import { addStock, consumeStock, deleteItem } from '@/app/actions/pantry'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { availableQty, expiryState, formatQty, remainingQty } from '@/lib/grocery'

type PantryItemRowProps = {
  item: {
    id: string
    name: string
    defaultUnit: string
    aisle: string | null
    minQty: number
  }
  lots: {
    id: string
    itemId: string
    qty: number
    consumedQty: number
    unit: string
    expiresAt: Date | null
  }[]
  now: Date
}

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

export function PantryItemRow({ item, lots, now }: PantryItemRowProps) {
  const onHand = availableQty(lots, item.id, item.defaultUnit)
  const isLow = onHand < item.minQty
  const expiringLots = lots.filter((lot) => {
    const state = expiryState(lot.expiresAt, now)
    return state === 'expired' || state === 'soon'
  })

  return (
    <li className="flex flex-col gap-4 rounded-lg border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate font-medium text-foreground">{item.name}</h2>
          <p className="text-sm text-muted-foreground">
            {item.aisle ?? 'Other'} · restock below {formatQty(item.minQty)} {item.defaultUnit}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <p className="font-mono text-xl tabular-nums text-foreground">
            {formatQty(onHand)}{' '}
            <span className="text-sm text-muted-foreground">{item.defaultUnit}</span>
          </p>
          {isLow && (
            <span className="rounded bg-warning px-2 py-0.5 text-xs font-medium text-warning-foreground">
              Running low
            </span>
          )}
        </div>
      </div>

      {expiringLots.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={`${item.name} expiry warnings`}>
          {expiringLots.map((lot) => {
            const state = expiryState(lot.expiresAt, now)
            return (
              <li
                key={lot.id}
                className="rounded-md bg-warning px-2 py-1 text-xs text-warning-foreground"
              >
                {formatQty(remainingQty(lot))} {lot.unit}{' '}
                {state === 'expired' ? 'expired' : 'expires soon'}
                {lot.expiresAt && ` · ${DATE_FORMAT.format(lot.expiresAt)}`}
              </li>
            )
          })}
        </ul>
      )}

      <div className="flex flex-wrap items-end gap-3">
        <form action={consumeStock} className="flex items-end gap-2">
          <input type="hidden" name="itemId" value={item.id} />
          <div className="flex flex-col gap-1">
            <Label htmlFor={`use-${item.id}`} className="text-xs text-muted-foreground">
              Used
            </Label>
            <Input
              id={`use-${item.id}`}
              name="qty"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              required
              className="w-24"
            />
          </div>
          <Button type="submit" variant="outline" size="sm">
            Use
          </Button>
        </form>

        <form action={addStock} className="flex flex-wrap items-end gap-2">
          <input type="hidden" name="itemId" value={item.id} />
          <div className="flex flex-col gap-1">
            <Label htmlFor={`add-${item.id}`} className="text-xs text-muted-foreground">
              Bought
            </Label>
            <Input
              id={`add-${item.id}`}
              name="qty"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              required
              className="w-24"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor={`expiry-${item.id}`} className="text-xs text-muted-foreground">
              Expires
            </Label>
            <Input id={`expiry-${item.id}`} name="expiresOn" type="date" className="w-40" />
          </div>
          <Button type="submit" variant="outline" size="sm">
            Add stock
          </Button>
        </form>

        <form action={deleteItem} className="ml-auto">
          <input type="hidden" name="id" value={item.id} />
          <Button type="submit" variant="ghost" size="sm" className="text-destructive" aria-label={`Delete ${item.name}`}>
            Delete
          </Button>
        </form>
      </div>
    </li>
  )
}
