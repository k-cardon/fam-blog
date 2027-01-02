import type { Metadata } from "next";
import { Suspense } from "react";
import { ErrorMessage } from "@/app/_components/error-message";
import { RecipeGridSkeleton } from "@/app/_components/recipe-card";
import RecipeIndex from "@/app/_components/recipe-index";
import { RecipeSummary } from "@/interfaces/recipe";
import { requireUserEmail } from "@/lib/auth";
import { getRecipeSummaries } from "@/lib/recipes";

export const metadata: Metadata = { title: "All recipes" };

export default async function RecipesPage() {
  await requireUserEmail("/recipe-index");

  return (
    <div className="page pt-8 md:pt-12">
      <h1 className="mb-6 font-display text-4xl text-leaf-dark md:text-5xl">All recipes</h1>
      <Suspense fallback={<RecipeGridSkeleton className="xl:grid-cols-3" />}>
        <Recipes />
      </Suspense>
    </div>
  );
}

async function Recipes() {
  let recipes: RecipeSummary[];
  try {
    recipes = await getRecipeSummaries();
  } catch (error) {
    console.error("Failed to fetch recipes:", error);
    return <ErrorMessage>The recipes couldn&apos;t be loaded. Please try again in a minute.</ErrorMessage>;
  }
  return <RecipeIndex recipes={recipes} />;
}
