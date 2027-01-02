"use client";

import { useEffect, useState } from "react";
import { isHeading, splitIngredient } from "@/lib/recipeText";
import { scaleIngredient } from "@/lib/scaleIngredient";
import { MultipleControl, ServingsControl } from "./servings-control";

type Props = {
  slug: string;
  ingredients: string[];
  servings: number | null;
};

// Like useState, but lasts until the tab is closed, so it survives a phone reloading the page mid-recipe.
function useTabState<T>(key: string, initial: T): [T, (value: T) => void] {
  const [value, setValue] = useState(initial);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(key);
      if (saved) setValue(JSON.parse(saved));
    } catch {
      // Storage can be turned off. Everything still works without it.
    }
  }, [key]);

  const save = (next: T) => {
    setValue(next);
    try {
      sessionStorage.setItem(key, JSON.stringify(next));
    } catch {}
  };

  return [value, save];
}

export function IngredientList({ slug, ingredients, servings: written }: Props) {
  const [ticked, setTicked] = useTabState<string[]>(`ticked:${slug}`, []);
  // A number of servings if the recipe says how many it serves. Otherwise a multiple, like 2 for double.
  const [chosen, setChosen] = useTabState(`amounts:${slug}:${written ?? "multiple"}`, written ?? 1);
  const factor = written ? chosen / written : chosen;

  return (
    <>
      {written ? (
        <>
          <ServingsControl written={written} servings={chosen} onChange={setChosen} />
          <p className="hidden font-bold print:block">
            For {chosen} {chosen === 1 ? "serving" : "servings"}
          </p>
        </>
      ) : (
        <MultipleControl factor={chosen} onChange={setChosen} />
      )}
      <p role="status" className="mb-2 mt-3 text-ink-soft empty:hidden">
        {factor !== 1 &&
          `${written ? `The recipe was written for ${written}.` : factor > 1 ? "Amounts are doubled." : "Amounts are halved."} Times, pan sizes and amounts in the method haven't changed.`}
      </p>

      <ul>
        {ingredients.map((ingredient, index) => {
          if (isHeading(ingredient)) {
            return (
              <li key={index} className="pb-1 pt-5 font-extrabold text-leaf">
                {ingredient}
              </li>
            );
          }
          const key = `${index} ${ingredient}`;
          const isTicked = ticked.includes(key);
          const { text, unchanged } = scaleIngredient(ingredient, factor);
          const { amount, name } = splitIngredient(text);
          return (
            <li key={index} className="border-b border-line print:break-inside-avoid">
              <label className="flex min-h-[3rem] cursor-pointer items-center gap-3 py-2 text-lg leading-snug print:min-h-0 print:py-1 print:text-base">
                <input
                  type="checkbox"
                  checked={isTicked}
                  onChange={() => setTicked(isTicked ? ticked.filter((item) => item !== key) : [...ticked, key])}
                  className="h-6 w-6 shrink-0 accent-leaf print:hidden"
                />
                <span className={`min-w-0 break-words ${isTicked ? "text-ink-soft line-through print:no-underline" : ""}`}>
                  {amount && <strong>{amount} </strong>}
                  {name}
                  {unchanged && <span className="text-base text-ink-soft"> (not changed)</span>}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      {ticked.length > 0 && (
        <button type="button" onClick={() => setTicked([])} className="text-link mt-3 min-h-[2.75rem] print:hidden">
          Clear ticks
        </button>
      )}
    </>
  );
}
