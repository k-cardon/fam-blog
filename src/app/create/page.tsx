import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import RecipeForm from "@/app/_components/recipe-form";
import { requireUserEmail } from "@/lib/auth";

export const metadata: Metadata = { title: "Add a recipe" };

export default async function CreateRecipe() {
  await requireUserEmail("/create");
  const session = await getServerSession();

  return <RecipeForm defaultAuthor={session?.user?.name ?? ""} />;
}
