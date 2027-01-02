export type Step = { number?: string; text: string };

const NUMBERED = /^(\d+)[.)]\s+(.*)$/;

// Recipes are stored as one block of text, usually with one numbered step per line.
export function parseSteps(instructions: string): Step[] {
  let lines = instructions.split('\n').map((line) => line.trim()).filter(Boolean);
  if (lines.length === 1) lines = splitRunOnSteps(lines[0]);

  return lines.map((line) => {
    const match = line.match(NUMBERED);
    return match ? { number: match[1], text: match[2] } : { text: line };
  });
}

// Splits "1. Mix. 2. Bake at 350. 3. Cool." by looking for each number in turn, so "350." isn't taken for a step.
function splitRunOnSteps(line: string): string[] {
  const steps: string[] = [];
  let rest = line;
  for (let next = Number(line.match(NUMBERED)?.[1]) + 1; next; next++) {
    const index = rest.search(new RegExp(`\\s${next}[.)]\\s`));
    if (index < 0) break;
    steps.push(rest.slice(0, index).trim());
    rest = rest.slice(index).trim();
  }
  return [...steps, rest];
}

export function numberSteps(text: string): string {
  return text
    .split('\n')
    .map((line) => line.trim().replace(/^\d+[.)]\s+/, ''))
    .filter(Boolean)
    .map((line, index) => `${index + 1}. ${line}`)
    .join('\n');
}

// Takes the numbers off for editing, or returns null if they don't simply run 1, 2, 3.
export function removeStepNumbers(instructions: string): string | null {
  const steps = parseSteps(instructions);
  return steps.length && steps.every((step, index) => step.number === String(index + 1))
    ? steps.map((step) => step.text).join('\n')
    : null;
}

const AMOUNT =
  /^((?:about )?[\d¼½¾⅓⅔⅛⅜⅝⅞][^\s]*(?:\s+(?:\d+\/\d+|[¼½¾⅓⅔⅛⅜⅝⅞]))?(?:\s+(?:cups?|tablespoons?|tbsps?|teaspoons?|tsps?|ounces?|oz|pounds?|lbs?|grams?|g|kg|ml|l|litres?|liters?|pints?|quarts?|cans?|cloves?|sticks?|pinch(?:es)?)\b\.?)?)\s+(.*)$/i;

export function splitIngredient(ingredient: string): { amount: string; name: string } {
  const match = ingredient.trim().match(AMOUNT);
  return match ? { amount: match[1], name: match[2] } : { amount: '', name: ingredient.trim() };
}

// Lines like "For the sauce:" are headings within the ingredients.
export const isHeading = (line: string) => line.trim().endsWith(':');

// Returns a usable web address, or null for sources like "Mom's old cookbook".
export function webAddress(link: string): string | null {
  const text = link.trim();
  if (/^https?:\/\/\S+$/i.test(text)) return text;
  return /^www\.\S+$/i.test(text) ? `https://${text}` : null;
}
