import { RecipeCard } from '@/components/recipes/recipe-card'
import { RecipeForm } from '@/components/recipes/recipe-form'
import { getRecipes } from '@/lib/queries'
import { requireHousehold } from '@/lib/session'

export default async function RecipesPage() {
  const { householdId } = await requireHousehold()
  const recipes = await getRecipes(householdId)

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Recipes</h1>
        <p className="text-sm text-muted-foreground">
          Add a recipe, then send only the ingredients you are missing to the list.
        </p>
      </header>

      <RecipeForm />

      {recipes.length === 0 ? (
        <p className="text-sm text-muted-foreground">No recipes yet.</p>
      ) : (
        <ul className="flex flex-col gap-3" aria-label="Saved recipes">
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </ul>
      )}
    </div>
  )
}
