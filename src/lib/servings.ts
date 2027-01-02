export const MAX_SERVINGS = 200;

// Returns null when it's blank, or undefined when it isn't a usable number of servings.
export function readServings(value: unknown): number | null | undefined {
  if (value === null || value === undefined || value === '') return null;
  const servings = typeof value === 'string' ? Number(value) : value;
  return typeof servings === 'number' && Number.isInteger(servings) && servings >= 1 && servings <= MAX_SERVINGS
    ? servings
    : undefined;
}

const RANGE = '(\\d+)(?:\\s*(?:-|–|—|to|or)\\s*\\d+)?';
const PATTERNS = [
  new RegExp(`(?<![\\d./])${RANGE}\\s*(?:[a-z]+\\s+){0,2}(?:servings?|serves|portions?|people|persons?)\\b`, 'i'),
  new RegExp(`\\b(?:serves|feeds)\\s*:?\\s*(?:about |up to )?${RANGE}`, 'i'),
  new RegExp(`\\b(?:servings|portions)\\s*:?\\s*${RANGE}`, 'i'),
];
const BARE = new RegExp(`^(?:(?:makes|yields?)\\s*:?\\s*)?${RANGE}$`, 'i');

// Recipe sites describe this as 4, "4", "Serves 4-6", ["12", "12 cookies"] and so on.
// A range gives its lower number. "12 cookies" gives nothing, since that isn't servings.
export function parseYield(recipeYield: unknown): number | undefined {
  const texts = [recipeYield].flat()
    .filter((item) => typeof item === 'string' || typeof item === 'number')
    .map((item) => String(item).replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  for (const pattern of PATTERNS) {
    for (const text of texts) {
      const found = text.match(pattern);
      if (found) return readServings(found[1]) ?? undefined;
    }
  }
  if (!texts.length || !texts.every((text) => BARE.test(text))) return undefined;
  return readServings(texts[0].match(BARE)![1]) ?? undefined;
}
