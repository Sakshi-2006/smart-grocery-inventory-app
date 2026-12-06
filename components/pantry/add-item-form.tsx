'use client'

import { useActionState } from 'react'
import { createItem } from '@/app/actions/pantry'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { initialActionState } from '@/lib/action-state'
import { AISLES, UNITS } from '@/lib/grocery'

const SELECT_CLASS =
  'h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'

export function AddItemForm() {
  const [state, formAction, pending] = useActionState(createItem, initialActionState)

  return (
    <section aria-labelledby="add-item-heading" className="rounded-lg border bg-card p-4">
      <h2 id="add-item-heading" className="mb-4 font-medium">
        Add an item
      </h2>
      <form action={formAction} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="item-name">Name</Label>
          <Input id="item-name" name="name" required maxLength={80} placeholder="Oat milk" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="item-aisle">Aisle</Label>
          <select id="item-aisle" name="aisle" defaultValue="Pantry" className={SELECT_CLASS}>
            {AISLES.map((aisle) => (
              <option key={aisle} value={aisle}>
                {aisle}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="item-unit">Unit</Label>
          <select id="item-unit" name="unit" defaultValue="pc" className={SELECT_CLASS}>
            {UNITS.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="item-qty">Quantity</Label>
          <Input
            id="item-qty"
            name="qty"
            type="number"
            inputMode="decimal"
            step="any"
            min="0"
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="item-min">Restock below</Label>
          <Input
            id="item-min"
            name="minQty"
            type="number"
            inputMode="decimal"
            step="any"
            min="0"
            defaultValue="1"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="item-expiry">Expires</Label>
          <Input id="item-expiry" name="expiresOn" type="date" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 lg:col-span-4">
          {state.error ? (
            <p role="alert" className="text-sm text-destructive">
              {state.error}
            </p>
          ) : (
            <span />
          )}
          <Button type="submit" disabled={pending}>
            {pending ? 'Adding...' : 'Add item'}
          </Button>
        </div>
      </form>
    </section>
  )
}
