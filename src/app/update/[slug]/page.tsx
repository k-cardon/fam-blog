import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import RecipeForm from "@/app/_components/recipe-form";
import { requireUserEmail } from "@/lib/auth";
import { getRecipe } from "@/lib/recipes";

export const metadata: Metadata = { title: "Edit recipe" };

export default async function UpdateRecipePage({ params }: { params: { slug: string } }) {
  const userEmail = await requireUserEmail(`/update/${params.slug}`);
  const recipe = await getRecipe(params.slug, userEmail);

  if (!recipe) {
    return notFound();
  }

  if (!recipe.canEdit) {
    return (
      <div className="page max-w-2xl py-16 text-center">
        <h1 className="font-display text-4xl text-leaf-dark">This one isn&apos;t yours to edit</h1>
        <p className="mb-6 mt-3 text-lg">You can only edit your own recipes. Ask {recipe.author} to change it.</p>
        <Link href={`/recipes/${recipe.slug}`} className="button">
          Back to the recipe
        </Link>
      </div>
    );
  }

  return <RecipeForm existingRecipe={recipe} />;
}
