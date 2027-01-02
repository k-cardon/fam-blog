import Link from "next/link";
import { RecipeSummary } from "@/interfaces/recipe";
import { isHeading, splitIngredient } from "@/lib/recipeText";
import { RecipePhoto } from "./recipe-photo";

export const GRID = "grid gap-3 sm:grid-cols-2 md:gap-5";

// The ingredients by name only, like "plums, brown sugar, ginger".
export const ingredientNames = (recipe: RecipeSummary) =>
  recipe.ingredients
    .filter((ingredient) => !isHeading(ingredient))
    .map((ingredient) => splitIngredient(ingredient).name.replace(/\([^)]*\)|^(?:cans?|tins?|jars?|packages?) (?:of )?/gi, "").split(",")[0].trim())
    .filter(Boolean)
    .join(", ");

// The words come first and a photo is extra, so cards with and without one sit well together.
export function RecipeCard({ recipe }: { recipe: RecipeSummary }) {
  return (
    <Link
      href={`/recipes/${recipe.slug}`}
      className="group flex sm:min-h-[9rem] min-h-[7.5rem] overflow-hidden rounded-xl border border-line bg-white transition-colors hover:border-leaf"
    >
      <div className="flex min-w-0 flex-1 flex-col p-4 md:p-5">
        <h3 className="line-clamp-3 break-words font-display text-xl leading-tight text-leaf-dark decoration-lemon decoration-4 underline-offset-4 group-hover:underline">
          {recipe.title}
        </h3>
        <p className="mt-1.5 font-bold">{recipe.author}</p>
        <p className="mt-auto line-clamp-2 break-words pt-2 leading-snug text-ink-soft">{ingredientNames(recipe)}</p>
      </div>
      <RecipePhoto src={recipe.image} sizes="160px" className="w-[36%] max-w-[10rem] shrink-0" />
    </Link>
  );
}

export function RecipeGridSkeleton({ className }: { className: string }) {
  return (
    <div role="status" className={`${GRID} ${className}`}>
      <span className="sr-only">Loading recipes</span>
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="min-h-[9rem] animate-pulse rounded-xl border border-line bg-white p-5">
          <div className="h-6 w-3/4 rounded bg-line" />
          <div className="mt-3 h-4 w-1/3 rounded bg-line" />
          <div className="mt-6 h-4 w-5/6 rounded bg-line" />
        </div>
      ))}
    </div>
  );
}
