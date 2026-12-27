import Container from "@/app/_components/container";
import { HeroRecipe } from "@/app/_components/hero-recipe";
import { Intro } from "@/app/_components/intro";
import { MoreRecipes } from "@/app/_components/more-recipes";
import { Recipe } from "@/interfaces/recipe";
import { getUserEmail } from "@/lib/auth";
import { getRecipes } from "@/lib/recipes";
import { redirect } from "next/navigation";

export default async function Home() {
  const userEmail = await getUserEmail();
  if (!userEmail) {
    redirect("/api/auth/signin");
  }

  let allRecipes: Recipe[] = [];
  let error: string | null = null;

  try {
    allRecipes = await getRecipes(userEmail);
    allRecipes.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  } catch (e) {
    console.error("Failed to fetch recipes:", e);
    error = "Failed to load recipes. Please try again later.";
  }

  const heroRecipe = allRecipes[0];
  const moreRecipes = allRecipes.slice(1);

  return (
    <main>
      <Container>
        <Intro />
        {error ? (
          <div className="text-red-500">{error}</div>
        ) : heroRecipe ? (
          <>
            <HeroRecipe
              title={heroRecipe.title}
              image={heroRecipe.image || '/assets/default.jpeg'}
              date={heroRecipe.date}
              author={heroRecipe.author}
              slug={heroRecipe.slug}
              excerpt={heroRecipe.instructions.substring(0, 200) + '...'}
            />
            {moreRecipes.length > 0 && <MoreRecipes recipes={moreRecipes} />}
          </>
        ) : (
          <div>No recipes found.</div>
        )}
      </Container>
    </main>
  );
}