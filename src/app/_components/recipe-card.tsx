import Link from "next/link";
import { RecipeSummary } from "@/interfaces/recipe";
import { RecipePhoto } from "./recipe-photo";

export const GRID = "grid grid-cols-2 gap-x-4 gap-y-7 md:gap-x-6 md:gap-y-9";

export function RecipeCard({ recipe }: { recipe: RecipeSummary }) {
  return (
    <Link href={`/recipes/${recipe.slug}`} className="group block rounded-xl">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-white">
        <RecipePhoto
          src={recipe.image}
          author={recipe.author}
          sizes="(min-width: 1024px) 400px, 50vw"
        />
      </div>
      <h3 className="mt-3 line-clamp-3 break-words text-lg font-extrabold md:text-xl leading-snug decoration-lemon decoration-4 underline-offset-4 group-hover:underline">
        {recipe.title}
      </h3>
      <p className="mt-1 text-ink-soft">{recipe.author}</p>
    </Link>
  );
}

export function RecipeGridSkeleton({ className }: { className: string }) {
  return (
    <div role="status" className={`${GRID} ${className}`}>
      <span className="sr-only">Loading recipes</span>
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="animate-pulse">
          <div className="aspect-[4/3] rounded-xl bg-line" />
          <div className="mt-3 h-6 w-3/4 rounded bg-line" />
          <div className="mt-2 h-4 w-1/3 rounded bg-line" />
        </div>
      ))}
    </div>
  );
}
