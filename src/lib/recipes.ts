import type { Recipe as DbRecipe } from "@prisma/client";
import { Recipe } from "@/interfaces/recipe";
import { prisma } from "@/lib/prisma";

// Exposes canEdit instead of the owner's email address.
export function toRecipe(recipe: DbRecipe, userEmail: string): Recipe {
  const { ownerEmail, ...rest } = recipe;
  return {
    ...rest,
    notes: recipe.notes || "",
    link: recipe.link || "",
    image: recipe.image || "",
    date: recipe.date.toISOString(),
    canEdit: ownerEmail === userEmail,
  };
}

export async function getRecipes(userEmail: string): Promise<Recipe[]> {
  const recipes = await prisma.recipe.findMany();
  return recipes.map((recipe) => toRecipe(recipe, userEmail));
}

export async function getRecipe(slug: string, userEmail: string): Promise<Recipe | null> {
  const recipe = await prisma.recipe.findUnique({ where: { slug } });
  return recipe && toRecipe(recipe, userEmail);
}
