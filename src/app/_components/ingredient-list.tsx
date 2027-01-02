"use client";

import { useEffect, useState } from "react";
import { isHeading, splitIngredient } from "@/lib/recipeText";

type Props = {
  slug: string;
  ingredients: string[];
};

// Ticks last until the tab is closed, so they survive a phone reloading the page mid-recipe.
export function IngredientList({ slug, ingredients }: Props) {
  const storageKey = `ticked:${slug}`;
  const [ticked, setTicked] = useState<string[]>([]);

  useEffect(() => {
    try {
      setTicked(JSON.parse(sessionStorage.getItem(storageKey) ?? "[]"));
    } catch {
      // Storage can be turned off. Ticking still works without it.
    }
  }, [storageKey]);

  const save = (next: string[]) => {
    setTicked(next);
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  };

  return (
    <>
      <ul>
        {ingredients.map((ingredient, index) => {
          if (isHeading(ingredient)) {
            return (
              <li key={index} className="pb-1 pt-5 font-extrabold text-leaf first:pt-1">
                {ingredient}
              </li>
            );
          }
          const key = `${index} ${ingredient}`;
          const isTicked = ticked.includes(key);
          const { amount, name } = splitIngredient(ingredient);
          return (
            <li key={index} className="border-b border-line print:break-inside-avoid">
              <label className="flex min-h-[3rem] cursor-pointer items-center gap-3 py-2 text-lg leading-snug print:min-h-0 print:py-1 print:text-base">
                <input
                  type="checkbox"
                  checked={isTicked}
                  onChange={() => save(isTicked ? ticked.filter((item) => item !== key) : [...ticked, key])}
                  className="h-6 w-6 shrink-0 accent-leaf print:hidden"
                />
                <span className={`min-w-0 break-words ${isTicked ? "text-ink-soft line-through print:no-underline" : ""}`}>
                  {amount && <strong>{amount} </strong>}
                  {name}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      {ticked.length > 0 && (
        <button type="button" onClick={() => save([])} className="text-link mt-3 min-h-[2.75rem] print:hidden">
          Clear ticks
        </button>
      )}
    </>
  );
}
