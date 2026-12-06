import { AddItemForm } from '@/components/pantry/add-item-form'
import { PantryItemRow } from '@/components/pantry/pantry-item-row'
import { getPantry } from '@/lib/queries'
import { requireHousehold } from '@/lib/session'

export default async function PantryPage() {
  const { householdId } = await requireHousehold()
  const { items, lots } = await getPantry(householdId)
  const now = new Date()

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Pantry</h1>
        <p className="text-sm text-muted-foreground">What you have on hand, and when it goes off.</p>
      </header>

      <AddItemForm />

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing in the pantry yet. Add your first item above.</p>
      ) : (
        <ul className="flex flex-col gap-3" aria-label="Pantry items">
          {items.map((pantryItem) => (
            <PantryItemRow
              key={pantryItem.id}
              item={pantryItem}
              lots={lots.filter((lot) => lot.itemId === pantryItem.id)}
              now={now}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
