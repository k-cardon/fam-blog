import Link from "next/link";
import { Suspense } from "react";
import { ErrorMessage } from "@/app/_components/error-message";
import { GRID, RecipeCard, RecipeGridSkeleton } from "@/app/_components/recipe-card";
import { RecipePhoto } from "@/app/_components/recipe-photo";
import { SearchForm } from "@/app/_components/search-form";
import { RecipeSummary } from "@/interfaces/recipe";
import { requireUserEmail } from "@/lib/auth";
import { getRecipeSummaries } from "@/lib/recipes";

const RECENT = 12;
const COLUMNS = "lg:grid-cols-3 xl:grid-cols-4";

export default async function Home() {
  await requireUserEmail("/");

  return (
    <div className="page pt-8 md:pt-12">
      <Suspense fallback={<RecipeGridSkeleton className={COLUMNS} />}>
        <LatestRecipes />
      </Suspense>
    </div>
  );
}

async function LatestRecipes() {
  let recipes: RecipeSummary[];
  try {
    recipes = await getRecipeSummaries();
  } catch (error) {
    console.error("Failed to fetch recipes:", error);
    return <ErrorMessage>The recipes couldn&apos;t be loaded. Please try again in a minute.</ErrorMessage>;
  }

  const [latest, ...others] = recipes;
  if (!latest) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <h1 className="font-display text-4xl text-leaf-dark">The cookbook is empty</h1>
        <p className="mb-6 mt-3 text-lg">Add the first recipe, or import one from a link.</p>
        <Link href="/create" className="button">
          Add a recipe
        </Link>
      </div>
    );
  }

  const cooks = new Set(recipes.map((recipe) => recipe.author.trim().toLowerCase())).size;
  const tags = Array.from(new Set(recipes.flatMap((recipe) => recipe.tags))).sort();

  return (
    <>
      <section className="grid items-center gap-8 lg:grid-cols-[5fr_7fr] lg:gap-14">
        <div className="min-w-0">
          <h1 className="text-balance font-display text-4xl leading-tight text-leaf-dark sm:text-5xl xl:text-6xl">
            The Cardon family cookbook
          </h1>
          <p className="mb-6 mt-3 text-lg text-ink-soft">
            {recipes.length} {recipes.length === 1 ? "recipe" : "recipes"} from {cooks}{" "}
            {cooks === 1 ? "cook" : "cooks"}
          </p>
          <SearchForm />
          {tags.length > 0 && (
            <ul
              aria-label="Kinds of recipe"
              className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 py-1 md:mx-0 md:flex-wrap md:px-0"
            >
              {tags.map((tag) => (
                <li key={tag}>
                  <Link href={`/recipe-index?tag=${encodeURIComponent(tag)}`} className="chip">
                    {tag}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Link href={`/recipes/${latest.slug}`} className="group block min-w-0 rounded-xl">
          <div className="relative aspect-[3/2] overflow-hidden rounded-xl border border-line">
            <RecipePhoto
              src={latest.image}
              author={latest.author}
              sizes="(min-width: 1280px) 700px, (min-width: 1024px) 58vw, 100vw"
              priority
            />
          </div>
          <div className="mt-4">
            <p className="font-bold text-ink-soft">Newest, from {latest.author}</p>
            <h2 className="line-clamp-3 break-words font-display text-2xl leading-tight text-ink decoration-lemon decoration-4 underline-offset-4 group-hover:underline md:text-3xl">
              {latest.title}
            </h2>
          </div>
        </Link>
      </section>

      {others.length > 0 && (
        <section className="mt-14">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2 className="font-display text-3xl text-leaf-dark">More recipes</h2>
            <Link href="/recipe-index" className="text-link py-2">
              See all {recipes.length}
            </Link>
          </div>
          <div className={`${GRID} ${COLUMNS}`}>
            {others.slice(0, RECENT).map((recipe) => (
              <RecipeCard key={recipe.slug} recipe={recipe} />
            ))}
          </div>
          {others.length > RECENT && (
            <div className="mt-10 text-center">
              <Link href="/recipe-index" className="button">
                See all {recipes.length} recipes
              </Link>
            </div>
          )}
        </section>
      )}
    </>
  );
}
