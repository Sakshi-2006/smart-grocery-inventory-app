'use server'

import { revalidatePath } from 'next/cache'
import { and, asc, eq, sql } from 'drizzle-orm'
import { z } from 'zod'
import type { ActionState } from '@/lib/action-state'
import { db } from '@/lib/db'
import { groceryEntry, inventoryLot, item, recipeIngredient } from '@/lib/db/schema'
import { AISLES, remainingQty, roundQty } from '@/lib/grocery'
import { requireHousehold } from '@/lib/session'
import {
  expiryDateSchema,
  firstIssueMessage,
  idSchema,
  parseOrThrow,
  quantitySchema,
  unitSchema,
} from '@/lib/validation'

const newItemSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80, 'Keep names under 80 characters'),
  unit: unitSchema,
  aisle: z.enum(AISLES, { error: 'Choose an aisle' }),
  minQty: z.coerce.number({ error: 'Enter a restock level' }).min(0).max(100000),
  qty: quantitySchema,
  expiresOn: expiryDateSchema,
})

const stockSchema = z.object({
  itemId: z.string().min(1),
  qty: quantitySchema,
  expiresOn: expiryDateSchema,
})

const consumeSchema = z.object({
  itemId: z.string().min(1),
  qty: quantitySchema,
})

function revalidateStock() {
  revalidatePath('/pantry')
  revalidatePath('/list')
}

export async function createItem(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = newItemSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: firstIssueMessage(parsed.error) }

  const { householdId } = await requireHousehold()
  const data = parsed.data

  const duplicate = await db
    .select({ id: item.id })
    .from(item)
    .where(
      and(
        eq(item.householdId, householdId),
        sql`lower(${item.name}) = lower(${data.name})`,
      ),
    )
    .limit(1)
  if (duplicate.length > 0) {
    return { error: `${data.name} is already in your pantry. Add stock to it instead.` }
  }

  const itemId = crypto.randomUUID()
  await db.transaction(async (tx) => {
    await tx.insert(item).values({
      id: itemId,
      householdId,
      name: data.name,
      defaultUnit: data.unit,
      aisle: data.aisle,
      minQty: data.minQty,
    })
    await tx.insert(inventoryLot).values({
      id: crypto.randomUUID(),
      householdId,
      itemId,
      qty: data.qty,
      consumedQty: 0,
      unit: data.unit,
      expiresAt: data.expiresOn,
    })
  })

  revalidateStock()
  return { error: null }
}

export async function addStock(formData: FormData) {
  const { householdId } = await requireHousehold()
  const data = parseOrThrow(stockSchema, Object.fromEntries(formData))

  const [owned] = await db
    .select({ defaultUnit: item.defaultUnit })
    .from(item)
    .where(and(eq(item.householdId, householdId), eq(item.id, data.itemId)))
    .limit(1)
  if (!owned) throw new Error('Item not found')

  await db.insert(inventoryLot).values({
    id: crypto.randomUUID(),
    householdId,
    itemId: data.itemId,
    qty: data.qty,
    consumedQty: 0,
    unit: owned.defaultUnit,
    expiresAt: data.expiresOn,
  })

  revalidateStock()
}

export async function consumeStock(formData: FormData) {
  const { householdId } = await requireHousehold()
  const data = parseOrThrow(consumeSchema, Object.fromEntries(formData))

  await db.transaction(async (tx) => {
    const lots = await tx
      .select()
      .from(inventoryLot)
      .where(
        and(
          eq(inventoryLot.householdId, householdId),
          eq(inventoryLot.itemId, data.itemId),
          sql`${inventoryLot.qty} > ${inventoryLot.consumedQty}`,
        ),
      )
      .orderBy(asc(inventoryLot.expiresAt), asc(inventoryLot.boughtAt))

    const available = roundQty(lots.reduce((sum, lot) => sum + remainingQty(lot), 0))
    if (data.qty > available) throw new Error(`Only ${available} available`)

    let toConsume = data.qty
    for (const lot of lots) {
      if (toConsume <= 0) break
      const take = Math.min(remainingQty(lot), toConsume)
      await tx
        .update(inventoryLot)
        .set({ consumedQty: roundQty(lot.consumedQty + take) })
        .where(and(eq(inventoryLot.id, lot.id), eq(inventoryLot.householdId, householdId)))
      toConsume = roundQty(toConsume - take)
    }
  })

  revalidateStock()
}

export async function deleteItem(formData: FormData) {
  const { householdId } = await requireHousehold()
  const { id: itemId } = parseOrThrow(idSchema, Object.fromEntries(formData))

  await db.transaction(async (tx) => {
    await tx
      .delete(inventoryLot)
      .where(and(eq(inventoryLot.householdId, householdId), eq(inventoryLot.itemId, itemId)))
    await tx
      .update(groceryEntry)
      .set({ itemId: null })
      .where(and(eq(groceryEntry.householdId, householdId), eq(groceryEntry.itemId, itemId)))
    await tx
      .update(recipeIngredient)
      .set({ itemId: null })
      .where(
        and(eq(recipeIngredient.householdId, householdId), eq(recipeIngredient.itemId, itemId)),
      )
    await tx
      .delete(item)
      .where(and(eq(item.householdId, householdId), eq(item.id, itemId)))
  })

  revalidatePath('/pantry')
  revalidatePath('/list')
  revalidatePath('/recipes')
}
