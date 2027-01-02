"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { RecipeSummary } from "@/interfaces/recipe";
import { GRID, RecipeCard } from "./recipe-card";

const searchText = (recipe: RecipeSummary) =>
  [recipe.title, recipe.author, ...recipe.tags, ...recipe.ingredients].join(" ").toLowerCase();

// The filters live in the address, so the back button and shared links keep them.
export default function RecipeIndex({ recipes }: { recipes: RecipeSummary[] }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const searchInput = useRef<HTMLInputElement>(null);

  const query = params.get("q") ?? "";
  const tag = params.get("tag") ?? "";
  const author = params.get("author") ?? "";
  const sort = params.get("sort") ?? "";

  // Follows the address when it changes some other way than by typing here.
  useEffect(() => {
    const input = searchInput.current;
    if (input && input !== document.activeElement) input.value = query;
  }, [query]);

  const setFilter = (name: string, value: string) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(name, value);
    else next.delete(name);
    window.history.replaceState(null, "", next.size ? `${pathname}?${next}` : pathname);
  };

  const tagCounts = new Map<string, number>();
  recipes.forEach((recipe) => recipe.tags.forEach((name) => tagCounts.set(name, (tagCounts.get(name) ?? 0) + 1)));
  const tags = Array.from(tagCounts).sort(([a], [b]) => a.localeCompare(b));
  const authors = Array.from(new Set(recipes.map((recipe) => recipe.author.trim()))).sort((a, b) => a.localeCompare(b));

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = recipes.filter(
    (recipe) =>
      (!tag || recipe.tags.includes(tag)) &&
      (!author || recipe.author.trim() === author) &&
      words.every((word) => searchText(recipe).includes(word)),
  );
  if (sort === "title") found.sort((a, b) => a.title.localeCompare(b.title));

  if (!recipes.length) {
    return (
      <p className="text-lg">
        There are no recipes yet. <Link href="/create" className="text-link">Add the first one</Link>.
      </p>
    );
  }

  const tagButton = (name: string, label: string, count: number) => (
    <li key={label}>
      <button
        type="button"
        aria-pressed={tag === name}
        onClick={() => setFilter("tag", name)}
        className={`chip gap-2 lg:w-full lg:justify-between lg:rounded-lg lg:border-transparent ${
          tag === name ? "!border-leaf !bg-leaf !text-white" : "lg:bg-transparent"
        }`}
      >
        {label}
        <span className={tag === name ? "" : "text-ink-soft"}>{count}</span>
      </button>
    </li>
  );

  return (
    <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
      <div className="lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:self-start lg:overflow-y-auto lg:p-1">
        <ul
          aria-label="Kinds of recipe"
          className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 md:mx-0 md:flex-wrap md:px-0 lg:flex-col lg:flex-nowrap lg:gap-0.5"
        >
          {tagButton("", "Everything", recipes.length)}
          {tags.map(([name, count]) => tagButton(name, name, count))}
        </ul>
      </div>

      <div>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-[minmax(0,1fr)_12rem_10rem] lg:mt-1">
          <input
            ref={searchInput}
            type="search"
            defaultValue={query}
            onChange={(event) => setFilter("q", event.target.value)}
            aria-label="Search by name, cook or ingredient"
            placeholder="Name, cook or ingredient"
            className="field col-span-2 md:col-span-1"
          />
          <select
            aria-label="Cook"
            value={author}
            onChange={(event) => setFilter("author", event.target.value)}
            className="field"
          >
            <option value="">Every cook</option>
            {authors.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <select
            aria-label="Order"
            value={sort}
            onChange={(event) => setFilter("sort", event.target.value)}
            className="field"
          >
            <option value="">Newest first</option>
            <option value="title">A to Z</option>
          </select>
        </div>

        <p role="status" className="my-5 text-ink-soft">
          {found.length} {found.length === 1 ? "recipe" : "recipes"}
        </p>

        {found.length ? (
          <div className={`${GRID} xl:grid-cols-3`}>
            {found.map((recipe) => (
              <RecipeCard key={recipe.slug} recipe={recipe} />
            ))}
          </div>
        ) : (
          <div className="py-8 text-lg">
            <p className="mb-4">Nothing matches. Try fewer words, or look through everything.</p>
            <button
              type="button"
              onClick={() => {
                if (searchInput.current) searchInput.current.value = "";
                window.history.replaceState(null, "", pathname);
              }}
              className="button"
            >
              Show all recipes
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
