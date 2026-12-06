'use client'

import { useActionState, useState } from 'react'
import { createRecipe } from '@/app/actions/recipes'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { type ActionState, initialActionState } from '@/lib/action-state'
import { UNITS } from '@/lib/grocery'

type IngredientDraft = { name: string; qty: string; unit: string }

const EMPTY_INGREDIENT: IngredientDraft = { name: '', qty: '', unit: 'pc' }

const SELECT_CLASS =
  'h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'

const TEXTAREA_CLASS =
  'min-h-28 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'

export function RecipeForm() {
  const [ingredients, setIngredients] = useState<IngredientDraft[]>([EMPTY_INGREDIENT])

  async function submitRecipe(previous: ActionState, formData: FormData) {
    const result = await createRecipe(previous, formData)
    if (!result.error) setIngredients([EMPTY_INGREDIENT])
    return result
  }

  const [state, formAction, pending] = useActionState(submitRecipe, initialActionState)

  function updateIngredient(index: number, patch: Partial<IngredientDraft>) {
    setIngredients((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)))
  }

  function removeIngredient(index: number) {
    setIngredients((rows) => rows.filter((_, i) => i !== index))
  }

  const serializedIngredients = JSON.stringify(
    ingredients
      .filter((ingredient) => ingredient.name.trim())
      .map(({ name, qty, unit }) => ({ name, qty, unit })),
  )

  return (
    <section aria-labelledby="new-recipe-heading" className="rounded-lg border bg-card p-4">
      <h2 id="new-recipe-heading" className="mb-4 font-medium">
        New recipe
      </h2>
      <form action={formAction} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="recipe-title">Title</Label>
          <Input id="recipe-title" name="title" required maxLength={100} placeholder="Weeknight pasta" />
        </div>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-sm font-medium">Ingredients</legend>
          {ingredients.map((ingredient, index) => (
            <div key={index} className="flex flex-wrap items-center gap-2">
              <Input
                aria-label={`Ingredient ${index + 1} name`}
                value={ingredient.name}
                onChange={(event) => updateIngredient(index, { name: event.target.value })}
                placeholder="Ingredient"
                maxLength={80}
                className="min-w-40 flex-1"
              />
              <Input
                aria-label={`Ingredient ${index + 1} quantity`}
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={ingredient.qty}
                onChange={(event) => updateIngredient(index, { qty: event.target.value })}
                placeholder="Qty"
                className="w-24"
              />
              <select
                aria-label={`Ingredient ${index + 1} unit`}
                value={ingredient.unit}
                onChange={(event) => updateIngredient(index, { unit: event.target.value })}
                className={SELECT_CLASS}
              >
                {UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={ingredients.length === 1}
                onClick={() => removeIngredient(index)}
                aria-label={`Remove ingredient ${index + 1}`}
              >
                Remove
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => setIngredients((rows) => [...rows, EMPTY_INGREDIENT])}
          >
            Add ingredient
          </Button>
        </fieldset>

        <div className="flex flex-col gap-2">
          <Label htmlFor="recipe-steps">Steps</Label>
          <textarea
            id="recipe-steps"
            name="steps"
            rows={5}
            maxLength={5000}
            placeholder="One step per line"
            className={TEXTAREA_CLASS}
          />
        </div>

        <input type="hidden" name="ingredients" value={serializedIngredients} />

        <div className="flex flex-wrap items-center justify-between gap-3">
          {state.error ? (
            <p role="alert" className="text-sm text-destructive">
              {state.error}
            </p>
          ) : (
            <span />
          )}
          <Button type="submit" disabled={pending}>
            {pending ? 'Saving...' : 'Save recipe'}
          </Button>
        </div>
      </form>
    </section>
  )
}
