import type { Metadata } from "next";
import { format, parseISO } from "date-fns";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IngredientList } from "@/app/_components/ingredient-list";
import { KeepAwakeButton } from "@/app/_components/keep-awake-button";
import { PrintButton } from "@/app/_components/print-button";
import { RecipePhoto } from "@/app/_components/recipe-photo";
import { getUserEmail, requireUserEmail } from "@/lib/auth";
import { getRecipe } from "@/lib/recipes";
import { parseSteps, webAddress } from "@/lib/recipeText";

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const userEmail = await getUserEmail();
  const recipe = userEmail && (await getRecipe(params.slug, userEmail));
  return recipe ? { title: recipe.title } : {};
}

export default async function RecipePage({ params }: Params) {
  const userEmail = await requireUserEmail(`/recipes/${params.slug}`);
  const recipe = await getRecipe(params.slug, userEmail);

  if (!recipe) {
    return notFound();
  }

  const steps = parseSteps(recipe.instructions);
  const source = recipe.link && webAddress(recipe.link);

  return (
    <article className="page pt-6 md:pt-12 print:max-w-none print:p-0">
      <header
        className={`grid items-center gap-6 lg:gap-14 print:block ${recipe.image ? "lg:grid-cols-[5fr_7fr]" : ""}`}
      >
        {recipe.image && (
          <div className="relative -mx-5 -mt-6 aspect-[4/3] overflow-hidden md:mx-0 md:mt-0 md:aspect-[3/2] md:rounded-xl lg:order-last print:hidden">
            <RecipePhoto
              src={recipe.image}
              author={recipe.author}
              alt={recipe.title}
              sizes="(min-width: 1280px) 700px, (min-width: 1024px) 58vw, 100vw"
              priority
            />
          </div>
        )}
        <div className="min-w-0 max-w-4xl">
          <h1
            className={`text-balance break-words font-display leading-tight text-leaf-dark ${
              recipe.title.length > 50 ? "text-3xl md:text-4xl" : "text-4xl md:text-5xl xl:text-6xl"
            }`}
          >
            {recipe.title}
          </h1>
          <p className="mt-3 text-lg">
            From the kitchen of <strong>{recipe.author}</strong>
          </p>
          <p className="text-ink-soft">
            Added <time dateTime={recipe.date}>{format(parseISO(recipe.date), "MMMM d, yyyy")}</time>
          </p>
          {recipe.tags.length > 0 && (
            <ul aria-label="Tags" className="mt-4 flex flex-wrap gap-2 print:hidden">
              {recipe.tags.map((tag) => (
                <li key={tag}>
                  <Link href={`/recipe-index?tag=${encodeURIComponent(tag)}`} className="chip">
                    {tag}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {/* On phones these stay within reach at the bottom of the screen. */}
          <div className="cook-bar fixed inset-x-0 bottom-0 z-40 flex flex-wrap justify-center gap-2 border-t border-line bg-white p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:static md:mt-6 md:justify-start md:border-0 md:bg-transparent md:p-0 print:hidden">
            <a href="#ingredients" className="button-quiet px-3 md:hidden">
              Ingredients
            </a>
            <a href="#method" className="button-quiet px-3 md:hidden">
              Method
            </a>
            <KeepAwakeButton />
            <PrintButton />
            {recipe.canEdit && (
              <Link href={`/update/${params.slug}`} className="button-quiet hidden md:inline-flex">
                Edit recipe
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-8 lg:gap-14 print:mt-4 print:grid-cols-[2fr_3fr] print:gap-8">
        <section
          id="ingredients"
          aria-labelledby="ingredients-heading"
          className="scroll-mt-4 self-start rounded-xl border border-t-8 border-line border-t-lemon bg-white px-5 pb-5 pt-4 md:sticky md:top-6 md:max-h-[calc(100vh-3rem)] md:overflow-y-auto print:static print:max-h-none print:border-0 print:p-0"
        >
          <h2 id="ingredients-heading" className="mb-2 font-display text-2xl text-leaf-dark">
            Ingredients
          </h2>
          <IngredientList slug={recipe.slug} ingredients={recipe.ingredients} />
        </section>

        <div className="min-w-0 max-w-[42rem]">
          <section id="method" aria-labelledby="method-heading" className="scroll-mt-4">
            <h2 id="method-heading" className="mb-5 font-display text-2xl text-leaf-dark">
              Method
            </h2>
            {/* The numbers are part of the text, so they are read out without list markup. */}
            <div className="space-y-6 text-lg leading-relaxed lg:text-xl lg:leading-relaxed print:space-y-2 print:text-base">
              {steps.map((step, index) => (
                <div key={index} className="flex gap-4 break-inside-avoid">
                  {step.number && (
                    <span className="w-9 shrink-0 font-display text-2xl leading-[1.3] text-leaf print:w-6 print:text-base">
                      {step.number}
                      <span className="sr-only">.</span>
                    </span>
                  )}
                  <p className="min-w-0 break-words">{step.text}</p>
                </div>
              ))}
            </div>
          </section>

          {recipe.notes && (
            <section className="mt-10 rounded-xl bg-lemon-pale p-5 print:mt-4 print:p-0">
              <h2 className="mb-2 font-display text-2xl text-leaf-dark">Notes</h2>
              <p className="whitespace-pre-line break-words text-lg leading-relaxed">{recipe.notes}</p>
            </section>
          )}

          {recipe.link && (
            <p className="mt-8 break-words">
              {source ? (
                <a href={source} target="_blank" rel="noopener noreferrer" className="text-link inline-block py-2">
                  See the original recipe
                </a>
              ) : (
                <>Source: {recipe.link}</>
              )}
            </p>
          )}

          {recipe.canEdit && (
            <Link href={`/update/${params.slug}`} className="button-quiet mt-6 md:hidden print:hidden">
              Edit recipe
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

type Params = {
  params: {
    slug: string;
  };
};
