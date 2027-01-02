"use client";

import { useEffect, useState } from "react";
import { MAX_SERVINGS } from "@/lib/servings";

const STEP_BUTTON =
  "h-12 w-12 shrink-0 rounded-lg border border-leaf bg-white text-2xl font-bold leading-none text-leaf transition-colors hover:bg-leaf-pale disabled:cursor-not-allowed disabled:opacity-50";

type ServingsProps = {
  written: number;
  servings: number;
  onChange: (servings: number) => void;
};

export function ServingsControl({ written, servings, onChange }: ServingsProps) {
  const [typed, setTyped] = useState(String(servings));

  useEffect(() => setTyped(String(servings)), [servings]);

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <label htmlFor="servings" className="mr-1 font-bold">
        Servings
      </label>
      <button
        type="button"
        aria-label="Fewer servings"
        disabled={servings <= 1}
        onClick={() => onChange(servings - 1)}
        className={STEP_BUTTON}
      >
        &minus;
      </button>
      <input
        id="servings"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={typed}
        onChange={(event) => {
          setTyped(event.target.value);
          const next = Number(event.target.value);
          if (Number.isInteger(next) && next >= 1 && next <= MAX_SERVINGS) onChange(next);
        }}
        onBlur={() => setTyped(String(servings))}
        className="field !w-16 text-center font-bold"
      />
      <button
        type="button"
        aria-label="More servings"
        disabled={servings >= MAX_SERVINGS}
        onClick={() => onChange(servings + 1)}
        className={STEP_BUTTON}
      >
        +
      </button>
      {servings !== written && (
        <button type="button" onClick={() => onChange(written)} className="text-link min-h-[2.75rem] px-1">
          Back to {written}
        </button>
      )}
    </div>
  );
}

const MULTIPLES = [
  { factor: 0.5, label: "Half" },
  { factor: 1, label: "As written" },
  { factor: 2, label: "Double" },
];

type MultipleProps = {
  factor: number;
  onChange: (factor: number) => void;
};

// For recipes that don't say how many they serve.
export function MultipleControl({ factor, onChange }: MultipleProps) {
  return (
    <div role="group" aria-label="Amounts" className="flex flex-wrap gap-2 print:hidden">
      {MULTIPLES.map((multiple) => (
        <button
          key={multiple.factor}
          type="button"
          aria-pressed={factor === multiple.factor}
          onClick={() => onChange(multiple.factor)}
          className={`min-h-[3rem] rounded-lg border border-leaf px-3 font-bold transition-colors ${
            factor === multiple.factor ? "bg-leaf text-white" : "bg-white text-leaf hover:bg-leaf-pale"
          }`}
        >
          {multiple.label}
        </button>
      ))}
    </div>
  );
}
