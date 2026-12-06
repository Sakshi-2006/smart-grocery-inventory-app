import { addRecipeToList, deleteRecipe } from '@/app/actions/recipes'
import { Button } from '@/components/ui/button'
import { formatQty } from '@/lib/grocery'

type RecipeCardProps = {
  recipe: {
    id: string
    title: string
    stepsMd: string
    ingredients: { id: string; name: string; qty: number; unit: string }[]
  }
}

export function RecipeCard({ recipe }: RecipeCardProps) {
  const steps = recipe.stepsMd
    .split('\n')
    .map((step) => step.trim())
    .filter(Boolean)

  return (
    <li className="flex flex-col gap-4 rounded-lg border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="font-medium text-foreground">{recipe.title}</h2>
        <div className="flex gap-2">
          <form action={addRecipeToList}>
            <input type="hidden" name="id" value={recipe.id} />
            <Button type="submit" variant="outline" size="sm">
              Add missing to list
            </Button>
          </form>
          <form action={deleteRecipe}>
            <input type="hidden" name="id" value={recipe.id} />
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="text-destructive"
              aria-label={`Delete ${recipe.title}`}
            >
              Delete
            </Button>
          </form>
        </div>
      </div>

      <ul aria-label={`Ingredients for ${recipe.title}`} className="grid gap-1 text-sm sm:grid-cols-2">
        {recipe.ingredients.map((ingredient) => (
          <li key={ingredient.id} className="flex justify-between gap-3">
            <span className="text-foreground">{ingredient.name}</span>
            <span className="font-mono tabular-nums text-muted-foreground">
              {formatQty(ingredient.qty)} {ingredient.unit}
            </span>
          </li>
        ))}
      </ul>

      {steps.length > 0 && (
        <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm text-foreground">
          {steps.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      )}
    </li>
  )
}
