'use server'

import { revalidatePath } from 'next/cache'
import { and, eq, sql } from 'drizzle-orm'
import { z } from 'zod'
import type { ActionState } from '@/lib/action-state'
import { db } from '@/lib/db'
import { groceryEntry, inventoryLot, item } from '@/lib/db/schema'
import { availableQty, roundQty } from '@/lib/grocery'
import { requireHousehold } from '@/lib/session'
import {
  firstIssueMessage,
  idSchema,
  parseOrThrow,
  quantitySchema,
  unitSchema,
} from '@/lib/validation'

const entrySchema = z.object({
  name: z.string().trim().min(1, 'Enter an item name').max(80, 'Keep names under 80 characters'),
  qty: z
    .union([z.literal(''), quantitySchema])
    .optional()
    .transform((value) => (typeof value === 'number' ? value : null)),
  unit: unitSchema,
})

function revalidateList() {
  revalidatePath('/list')
}

export async function addListEntry(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = entrySchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: firstIssueMessage(parsed.error) }

  const { householdId } = await requireHousehold()
  const { name, qty, unit } = parsed.data

  const [linked] = await db
    .select()
    .from(item)
    .where(and(eq(item.householdId, householdId), sql`lower(${item.name}) = lower(${name})`))
    .limit(1)

  await db.insert(groceryEntry).values({
    id: crypto.randomUUID(),
    householdId,
    itemId: linked?.id ?? null,
    customText: name,
    qty,
    unit: linked?.defaultUnit ?? unit,
    aisle: linked?.aisle ?? 'Other',
    source: 'manual',
  })

  revalidateList()
  return { error: null }
}

export async function toggleEntry(formData: FormData) {
  const { householdId } = await requireHousehold()
  const { id } = parseOrThrow(idSchema, Object.fromEntries(formData))

  await db
    .update(groceryEntry)
    .set({ checked: sql`not ${groceryEntry.checked}` })
    .where(and(eq(groceryEntry.householdId, householdId), eq(groceryEntry.id, id)))

  revalidateList()
}

export async function removeEntry(formData: FormData) {
  const { householdId } = await requireHousehold()
  const { id } = parseOrThrow(idSchema, Object.fromEntries(formData))

  await db
    .delete(groceryEntry)
    .where(and(eq(groceryEntry.householdId, householdId), eq(groceryEntry.id, id)))

  revalidateList()
}

export async function completeChecked() {
  const { householdId } = await requireHousehold()

  await db.transaction(async (tx) => {
    const checked = await tx
      .select()
      .from(groceryEntry)
      .where(and(eq(groceryEntry.householdId, householdId), eq(groceryEntry.checked, true)))

    for (const entry of checked) {
      if (!entry.itemId) continue
      const [linked] = await tx
        .select()
        .from(item)
        .where(and(eq(item.householdId, householdId), eq(item.id, entry.itemId)))
        .limit(1)
      if (!linked) continue

      await tx.insert(inventoryLot).values({
        id: crypto.randomUUID(),
        householdId,
        itemId: linked.id,
        qty: entry.qty ?? 1,
        consumedQty: 0,
        unit: entry.unit ?? linked.defaultUnit,
      })
    }

    await tx
      .delete(groceryEntry)
      .where(and(eq(groceryEntry.householdId, householdId), eq(groceryEntry.checked, true)))
  })

  revalidateList()
  revalidatePath('/pantry')
}

export async function addLowStockToList() {
  const { householdId } = await requireHousehold()

  const [items, lots, openEntries] = await Promise.all([
    db.select().from(item).where(eq(item.householdId, householdId)),
    db.select().from(inventoryLot).where(eq(inventoryLot.householdId, householdId)),
    db
      .select({ itemId: groceryEntry.itemId })
      .from(groceryEntry)
      .where(and(eq(groceryEntry.householdId, householdId), eq(groceryEntry.checked, false))),
  ])

  const queuedItemIds = new Set(openEntries.map((entry) => entry.itemId))
  const rows = items
    .filter((candidate) => {
      if (queuedItemIds.has(candidate.id)) return false
      return availableQty(lots, candidate.id, candidate.defaultUnit) < candidate.minQty
    })
    .map((candidate) => {
      const onHand = availableQty(lots, candidate.id, candidate.defaultUnit)
      return {
        id: crypto.randomUUID(),
        householdId,
        itemId: candidate.id,
        customText: candidate.name,
        qty: Math.max(1, roundQty(candidate.minQty - onHand)),
        unit: candidate.defaultUnit,
        aisle: candidate.aisle ?? 'Other',
        source: 'low-stock',
      }
    })

  if (rows.length > 0) await db.insert(groceryEntry).values(rows)

  revalidateList()
}
