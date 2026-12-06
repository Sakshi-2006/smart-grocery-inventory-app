import { asc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  groceryEntry,
  householdMember,
  inventoryLot,
  item,
  recipe,
  recipeIngredient,
  user,
} from '@/lib/db/schema'
import { remainingQty } from '@/lib/grocery'

export async function getPantry(householdId: string) {
  const [items, lots] = await Promise.all([
    db
      .select()
      .from(item)
      .where(eq(item.householdId, householdId))
      .orderBy(asc(item.aisle), asc(item.name)),
    db
      .select()
      .from(inventoryLot)
      .where(eq(inventoryLot.householdId, householdId))
      .orderBy(asc(inventoryLot.expiresAt), asc(inventoryLot.boughtAt)),
  ])
  return { items, lots: lots.filter((lot) => remainingQty(lot) > 0) }
}

export function getGroceryEntries(householdId: string) {
  return db
    .select()
    .from(groceryEntry)
    .where(eq(groceryEntry.householdId, householdId))
    .orderBy(asc(groceryEntry.checked), asc(groceryEntry.aisle), asc(groceryEntry.createdAt))
}

export async function getRecipes(householdId: string) {
  const [recipes, ingredients] = await Promise.all([
    db
      .select()
      .from(recipe)
      .where(eq(recipe.householdId, householdId))
      .orderBy(asc(recipe.title)),
    db.select().from(recipeIngredient).where(eq(recipeIngredient.householdId, householdId)),
  ])
  return recipes.map((r) => ({
    ...r,
    ingredients: ingredients.filter((ingredient) => ingredient.recipeId === r.id),
  }))
}

export function getMembers(householdId: string) {
  return db
    .select({ id: user.id, name: user.name, role: householdMember.role })
    .from(householdMember)
    .innerJoin(user, eq(user.id, householdMember.userId))
    .where(eq(householdMember.householdId, householdId))
    .orderBy(asc(householdMember.joinedAt))
}
