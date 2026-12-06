export const UNITS = ['pc', 'g', 'kg', 'ml', 'l', 'tbsp', 'tsp', 'pack'] as const
export type Unit = (typeof UNITS)[number]

export const AISLES = [
  'Produce',
  'Dairy',
  'Meat & Seafood',
  'Bakery',
  'Frozen',
  'Pantry',
  'Beverages',
  'Household',
  'Other',
] as const
export type Aisle = (typeof AISLES)[number]

export const EXPIRY_WARNING_DAYS = 3

type Lot = { qty: number; consumedQty: number }
type Stock = Lot & { itemId: string; unit: string }

export type ExpiryState = 'expired' | 'soon' | 'ok'

export function roundQty(value: number) {
  return Math.round(value * 100) / 100
}

export function formatQty(value: number) {
  return String(roundQty(value))
}

export function remainingQty(lot: Lot) {
  return Math.max(0, roundQty(lot.qty - lot.consumedQty))
}

export function availableQty(lots: Stock[], itemId: string, unit: string) {
  return roundQty(
    lots
      .filter((lot) => lot.itemId === itemId && lot.unit === unit)
      .reduce((sum, lot) => sum + remainingQty(lot), 0),
  )
}

export function expiryState(expiresAt: Date | null, now: Date): ExpiryState | null {
  if (!expiresAt) return null
  const daysLeft = (expiresAt.getTime() - now.getTime()) / 86_400_000
  if (daysLeft < 0) return 'expired'
  if (daysLeft <= EXPIRY_WARNING_DAYS) return 'soon'
  return 'ok'
}

export function matchItemByName<T extends { id: string; name: string }>(items: T[], name: string) {
  const target = name.trim().toLowerCase()
  return items.find((candidate) => candidate.name.trim().toLowerCase() === target) ?? null
}
