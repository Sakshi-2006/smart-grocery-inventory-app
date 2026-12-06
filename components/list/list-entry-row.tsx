import { removeEntry, toggleEntry } from '@/app/actions/list'
import { Button } from '@/components/ui/button'
import { formatQty } from '@/lib/grocery'

type ListEntryRowProps = {
  entry: {
    id: string
    customText: string | null
    qty: number | null
    unit: string | null
    checked: boolean
    source: string
  }
}

const SOURCE_LABELS: Record<string, string> = {
  'low-stock': 'Running low',
  recipe: 'From a recipe',
}

export function ListEntryRow({ entry }: ListEntryRowProps) {
  const name = entry.customText ?? 'Untitled item'
  const sourceLabel = SOURCE_LABELS[entry.source]

  return (
    <li className="flex items-center gap-3 py-3">
      <form action={toggleEntry}>
        <input type="hidden" name="id" value={entry.id} />
        <button
          type="submit"
          role="checkbox"
          aria-checked={entry.checked}
          aria-label={`${entry.checked ? 'Unmark' : 'Mark'} ${name} as in cart`}
          className="flex size-5 shrink-0 items-center justify-center rounded border border-input transition-colors aria-checked:border-primary aria-checked:bg-primary"
        >
          {entry.checked && <span aria-hidden="true" className="size-2 rounded-sm bg-primary-foreground" />}
        </button>
      </form>

      <div className="min-w-0 flex-1">
        <p className={entry.checked ? 'truncate text-muted-foreground line-through' : 'truncate text-foreground'}>
          {name}
        </p>
        {sourceLabel && <p className="text-xs text-muted-foreground">{sourceLabel}</p>}
      </div>

      {entry.qty !== null && (
        <span className="font-mono text-sm tabular-nums text-muted-foreground">
          {formatQty(entry.qty)} {entry.unit}
        </span>
      )}

      <form action={removeEntry}>
        <input type="hidden" name="id" value={entry.id} />
        <Button type="submit" variant="ghost" size="sm" aria-label={`Remove ${name}`}>
          Remove
        </Button>
      </form>
    </li>
  )
}
