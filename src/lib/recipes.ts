import type { Recipe as DbRecipe } from "@prisma/client";
import { cache } from "react";
import { Recipe, RecipeSummary } from "@/interfaces/recipe";
import { prisma } from "@/lib/prisma";

// Recipes without a photo used to be given this stock picture.
const withoutStockPhoto = (image: string | null) => (image && !/assets\/default\.jpe?g$/i.test(image) ? image : "");

// Exposes canEdit instead of the owner's email address.
export function toRecipe(recipe: DbRecipe, userEmail: string): Recipe {
  const { ownerEmail, ...rest } = recipe;
  return {
    ...rest,
    notes: recipe.notes || "",
    link: recipe.link || "",
    image: withoutStockPhoto(recipe.image),
    date: recipe.date.toISOString(),
    canEdit: ownerEmail === userEmail,
  };
}

export async function getRecipes(userEmail: string): Promise<Recipe[]> {
  const recipes = await prisma.recipe.findMany();
  return recipes.map((recipe) => toRecipe(recipe, userEmail));
}

// Newest first.
export async function getRecipeSummaries(): Promise<RecipeSummary[]> {
  const recipes = await prisma.recipe.findMany({
    select: { slug: true, title: true, author: true, image: true, date: true, tags: true, ingredients: true },
    orderBy: { date: "desc" },
  });
  return recipes.map((recipe) => ({ ...recipe, image: withoutStockPhoto(recipe.image), date: recipe.date.toISOString() }));
}

// Cached within a request, since a page and its title both need the recipe.
export const getRecipe = cache(async (slug: string, userEmail: string): Promise<Recipe | null> => {
  const recipe = await prisma.recipe.findUnique({ where: { slug } });
  return recipe && toRecipe(recipe, userEmail);
});
