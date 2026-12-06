'use client'

import { useActionState } from 'react'
import { addListEntry } from '@/app/actions/list'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { initialActionState } from '@/lib/action-state'
import { UNITS } from '@/lib/grocery'

const SELECT_CLASS =
  'h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'

export function AddListEntryForm() {
  const [state, formAction, pending] = useActionState(addListEntry, initialActionState)

  return (
    <section aria-labelledby="add-entry-heading" className="flex flex-col gap-3">
      <h2 id="add-entry-heading" className="sr-only">
        Add to list
      </h2>
      <form action={formAction} className="flex flex-wrap items-end gap-2">
        <div className="flex min-w-48 flex-1 flex-col gap-2">
          <Label htmlFor="entry-name" className="sr-only">
            Item
          </Label>
          <Input id="entry-name" name="name" required maxLength={80} placeholder="Add an item" />
        </div>
        <div className="flex w-24 flex-col gap-2">
          <Label htmlFor="entry-qty" className="sr-only">
            Quantity
          </Label>
          <Input
            id="entry-qty"
            name="qty"
            type="number"
            inputMode="decimal"
            step="any"
            min="0"
            placeholder="Qty"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="entry-unit" className="sr-only">
            Unit
          </Label>
          <select id="entry-unit" name="unit" defaultValue="pc" className={SELECT_CLASS}>
            {UNITS.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? 'Adding...' : 'Add'}
        </Button>
        {state.error && (
          <p role="alert" className="w-full text-sm text-destructive">
            {state.error}
          </p>
        )}
      </form>
    </section>
  )
}
