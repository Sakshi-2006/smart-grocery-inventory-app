import { addLowStockToList, completeChecked } from '@/app/actions/list'
import { AddListEntryForm } from '@/components/list/add-list-entry-form'
import { ListEntryRow } from '@/components/list/list-entry-row'
import { Button } from '@/components/ui/button'
import { availableQty } from '@/lib/grocery'
import { getGroceryEntries, getPantry } from '@/lib/queries'
import { requireHousehold } from '@/lib/session'

export default async function ListPage() {
  const { householdId } = await requireHousehold()
  const [{ items, lots }, entries] = await Promise.all([
    getPantry(householdId),
    getGroceryEntries(householdId),
  ])

  const openEntries = entries.filter((entry) => !entry.checked)
  const inCart = entries.filter((entry) => entry.checked)
  const queuedItemIds = new Set(openEntries.map((entry) => entry.itemId))
  const lowStock = items.filter(
    (candidate) =>
      !queuedItemIds.has(candidate.id) &&
      availableQty(lots, candidate.id, candidate.defaultUnit) < candidate.minQty,
  )

  const entriesByAisle = new Map<string, typeof openEntries>()
  for (const entry of openEntries) {
    const aisle = entry.aisle ?? 'Other'
    entriesByAisle.set(aisle, [...(entriesByAisle.get(aisle) ?? []), entry])
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Shopping list</h1>
        <p className="text-sm text-muted-foreground">
          {openEntries.length} to buy. Everyone in this household sees the same list.
        </p>
      </header>

      {lowStock.length > 0 && (
        <section
          aria-labelledby="low-stock-heading"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-warning p-4 text-warning-foreground"
        >
          <div className="min-w-0">
            <h2 id="low-stock-heading" className="font-medium">
              Running low
            </h2>
            <p className="text-sm">{lowStock.map((candidate) => candidate.name).join(', ')}</p>
          </div>
          <form action={addLowStockToList}>
            <Button type="submit" variant="secondary">
              Add {lowStock.length} to list
            </Button>
          </form>
        </section>
      )}

      <AddListEntryForm />

      {openEntries.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing on the list yet.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {[...entriesByAisle.entries()].map(([aisle, group]) => (
            <section key={aisle} aria-label={aisle} className="flex flex-col gap-2">
              <h2 className="text-sm font-medium text-muted-foreground">{aisle}</h2>
              <ul className="divide-y rounded-lg border bg-card px-4">
                {group.map((entry) => (
                  <ListEntryRow key={entry.id} entry={entry} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {inCart.length > 0 && (
        <section aria-labelledby="in-cart-heading" className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="in-cart-heading" className="text-sm font-medium text-muted-foreground">
              In cart
            </h2>
            <form action={completeChecked}>
              <Button type="submit" size="sm">
                Move to pantry
              </Button>
            </form>
          </div>
          <ul className="divide-y rounded-lg border bg-card px-4">
            {inCart.map((entry) => (
              <ListEntryRow key={entry.id} entry={entry} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
