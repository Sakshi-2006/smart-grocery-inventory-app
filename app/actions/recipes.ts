'use server'

import { revalidatePath } from 'next/cache'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import type { ActionState } from '@/lib/action-state'
import { db } from '@/lib/db'
import { groceryEntry, inventoryLot, item, recipe, recipeIngredient } from '@/lib/db/schema'
import { availableQty, matchItemByName, roundQty } from '@/lib/grocery'
import { requireHousehold } from '@/lib/session'
import {
  firstIssueMessage,
  idSchema,
  parseOrThrow,
  quantitySchema,
  unitSchema,
} from '@/lib/validation'

const ingredientSchema = z.object({
  name: z.string().trim().min(1, 'Ingredient name is required').max(80),
  qty: quantitySchema,
  unit: unitSchema,
})

const recipeSchema = z.object({
  title: z.string().trim().min(1, 'Give the recipe a title').max(100),
  steps: z.string().trim().max(5000, 'Keep steps under 5000 characters'),
  ingredients: z
    .array(ingredientSchema)
    .min(1, 'Add at least one ingredient')
    .max(40, 'Too many ingredients'),
})

function parseIngredients(raw: FormDataEntryValue | null) {
  try {
    return JSON.parse(String(raw ?? '[]')) as unknown
  } catch {
    return null
  }
}

export async function createRecipe(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const { householdId } = await requireHousehold()

  const ingredients = parseIngredients(formData.get('ingredients'))
  if (ingredients === null) return { error: 'The ingredient list could not be read. Try again.' }

  const parsed = recipeSchema.safeParse({
    title: formData.get('title') ?? '',
    steps: formData.get('steps') ?? '',
    ingredients,
  })
  if (!parsed.success) return { error: firstIssueMessage(parsed.error) }

  const items = await db
    .select({ id: item.id, name: item.name })
    .from(item)
    .where(eq(item.householdId, householdId))

  const recipeId = crypto.randomUUID()
  await db.transaction(async (tx) => {
    await tx.insert(recipe).values({
      id: recipeId,
      householdId,
      title: parsed.data.title,
      stepsMd: parsed.data.steps,
    })
    await tx.insert(recipeIngredient).values(
      parsed.data.ingredients.map((ingredient) => ({
        id: crypto.randomUUID(),
        recipeId,
        householdId,
        itemId: matchItemByName(items, ingredient.name)?.id ?? null,
        name: ingredient.name,
        qty: ingredient.qty,
        unit: ingredient.unit,
      })),
    )
  })

  revalidatePath('/recipes')
  return { error: null }
}

export async function addRecipeToList(formData: FormData) {
  const { householdId } = await requireHousehold()
  const { id: recipeId } = parseOrThrow(idSchema, Object.fromEntries(formData))

  const [found] = await db
    .select()
    .from(recipe)
    .where(and(eq(recipe.householdId, householdId), eq(recipe.id, recipeId)))
    .limit(1)
  if (!found) throw new Error('Recipe not found')

  const [ingredients, items, lots, openEntries] = await Promise.all([
    db
      .select()
      .from(recipeIngredient)
      .where(
        and(
          eq(recipeIngredient.householdId, householdId),
          eq(recipeIngredient.recipeId, recipeId),
        ),
      ),
    db.select().from(item).where(eq(item.householdId, householdId)),
    db.select().from(inventoryLot).where(eq(inventoryLot.householdId, householdId)),
    db
      .select({ itemId: groceryEntry.itemId, customText: groceryEntry.customText })
      .from(groceryEntry)
      .where(and(eq(groceryEntry.householdId, householdId), eq(groceryEntry.checked, false))),
  ])

  const queuedItemIds = new Set(openEntries.map((entry) => entry.itemId))
  const queuedNames = new Set(openEntries.map((entry) => entry.customText?.toLowerCase()))

  const rows = []
  for (const ingredient of ingredients) {
    const linked = ingredient.itemId
      ? items.find((candidate) => candidate.id === ingredient.itemId) ?? null
      : matchItemByName(items, ingredient.name)

    const missing = roundQty(
      ingredient.qty - (linked ? availableQty(lots, linked.id, ingredient.unit) : 0),
    )
    if (missing <= 0) continue
    if (linked ? queuedItemIds.has(linked.id) : queuedNames.has(ingredient.name.toLowerCase())) continue

    rows.push({
      id: crypto.randomUUID(),
      householdId,
      itemId: linked?.id ?? null,
      customText: ingredient.name,
      qty: missing,
      unit: ingredient.unit,
      aisle: linked?.aisle ?? 'Other',
      source: 'recipe',
    })
  }

  if (rows.length > 0) await db.insert(groceryEntry).values(rows)

  revalidatePath('/list')
}

export async function deleteRecipe(formData: FormData) {
  const { householdId } = await requireHousehold()
  const { id: recipeId } = parseOrThrow(idSchema, Object.fromEntries(formData))

  await db.transaction(async (tx) => {
    await tx
      .delete(recipeIngredient)
      .where(
        and(
          eq(recipeIngredient.householdId, householdId),
          eq(recipeIngredient.recipeId, recipeId),
        ),
      )
    await tx
      .delete(recipe)
      .where(and(eq(recipe.householdId, householdId), eq(recipe.id, recipeId)))
  })

  revalidatePath('/recipes')
}
