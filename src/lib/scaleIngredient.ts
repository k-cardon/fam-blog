// Changes the amounts in an ingredient as it was typed, like "1 1/2 cups (360 ml) milk".
// Anything it isn't sure about stays exactly as written.

const GLYPHS: Record<string, string> = {
  '½': '1/2', '¼': '1/4', '¾': '3/4', '⅓': '1/3', '⅔': '2/3', '⅛': '1/8', '⅜': '3/8', '⅝': '5/8', '⅞': '7/8',
  '⅕': '1/5', '⅙': '1/6', '⅚': '5/6',
};
const GLYPH = `[${Object.keys(GLYPHS).join('')}]`;
const FRACTION = '\\d+\\s*[/⁄]\\s*\\d+';
const NUMBER = [
  `\\d+\\s*${GLYPH}`, // 1½
  `\\d+(?:\\s+(?:and\\s+|&\\s*)?|-)(?:${FRACTION}|${GLYPH})`, // 1 1/2, 1 and 1/2, 1-1/2
  FRACTION,
  GLYPH,
  '\\d{1,3}(?:,\\d{3})+(?!\\d)', // 1,000
  '\\d*[.,]\\d+', // 1.5
  '\\d+',
].join('|');
const AMOUNT = `(${NUMBER})(?:(\\s*(?:-|–|—|\\bto\\b|\\bor\\b)\\s*)(${NUMBER}))?`;

const METRIC = 'kilograms?|kilos?|kgs?|grams?|gr?|millilit(?:er|re)s?|mls?|centilit(?:er|re)s?|cl|decilit(?:er|re)s?|dl|lit(?:er|re)s?|l';
const WEIGHT = `${METRIC}|ounces?|oz|pounds?|lbs?`;
const MEASURE = `(?:fl(?:uid)?\\.?\\s*)?(?:${WEIGHT}|cups?|c|tablespoons?|tbsps?|tbs|teaspoons?|tsps?|t|pints?|pts?|quarts?|qts?|gallons?|sticks?)(?![a-z])\\.?`;
const LENGTH = '(?:inch(?:es)?|in\\.|cm|mm|centimet(?:er|re)s?)(?![a-z])|["”″]';
const CONTAINER = '(?:cans?|tins?|jars?|bottles?|cartons?|packages?|packets?|packs?|pkgs?|pkts?|boxes|box|bags?|tubs?|tubes?|pouch(?:es)?|sachets?|envelopes?|containers?|blocks?|loaf|loaves)(?![a-z])';

const LEADING = new RegExp(
  `^(\\s*(?:optional:\\s*)?(?:(?:about|approx(?:\\.|imately)?|around|roughly|scant|heap(?:ed|ing)|generous|~|(?:[a-z]+\\s+){0,3}(?:juice|zest|rind|peel)\\s+(?:of|from))\\s*)?)${AMOUNT}(?![\\d/⁄])`,
  'i',
);
const AMOUNTS_IN_BRACKETS = new RegExp(`(?<![\\d.-]|\\d[/⁄])${AMOUNT}(\\s*-?\\s*(?:${MEASURE}|small|medium|large|whole|cloves?))`, 'gi');
const JOINER = '(?:\\bplus|\\+|\\band|\\bor|/)\\s*(?:about\\s+)?';
const FURTHER_AMOUNT = new RegExp(`(${JOINER})${AMOUNT}(\\s*${MEASURE})`, 'gi');
// "1 egg plus 2 yolks"
const FURTHER_COUNT = new RegExp(`((?:\\bplus|\\+)\\s*)${AMOUNT}(?![\\d/⁄])(?!\\s*${MEASURE})`, 'gi');
const ENDS_WITH_FURTHER_AMOUNT = new RegExp(`${JOINER}${AMOUNT}\\s*${MEASURE}\\s*$`, 'i');

// What can follow a number that isn't an amount: 2% milk, 350°F, 10 minutes, 5-spice, 2nd, 1:1, "1. Flour".
const NOT_AN_AMOUNT = new RegExp(
  `^(?:\\s*(?:%|°|º|percent\\b|degrees?\\b|(?:minutes?|mins?|hours?|hrs?|seconds?|secs?|days?)\\b|spice\\b)|[:.)]|(?:st|nd|rd|th)\\b|-(?!\\s*(?:${MEASURE}|${LENGTH}))\\s*[a-z])`,
  'i',
);
const EQUIPMENT = /\b(?:(?:spring|cake|loaf|pie|muffin|roasting|sheet|baking|bundt|tart|frying|sauce)[\s-]*(?:form)?[\s-]*(?:pans?|tins?|dish(?:es)?|sheets?|trays?)|skillets?|ramekins?|parchment|skewers?)\b/i;
const DIMENSIONS = new RegExp(`^\\s*(?:${LENGTH})?\\s*[x×]\\s*(?:${NUMBER})(?![\\d.,/⁄])(?!\\s*-?\\s*(?:${MEASURE}))`, 'i');
// The size of one thing, like a "28 oz can" or a "2-inch piece".
const SIZE = new RegExp(`^(?:\\s*-?\\s*(?:${WEIGHT})(?![a-z])\\.?(?:\\s*/\\s*${AMOUNT}\\s*(?:${WEIGHT})(?![a-z])\\.?)?[\\s-]*${CONTAINER}|\\s*-\\s*(?:${WEIGHT})(?![a-z])|\\s*-?\\s*(?:${LENGTH}))`, 'i');

const SIZE_OF_EACH = new RegExp(`\\b(?:each|per|from|${CONTAINER})\\b|°|\\binch`, 'i');
const TOTAL_IN_BRACKETS = /^[\s(]*(?:about|approx(?:\.|imately)?|around|roughly|or|~)/i;

function parseNumber(text: string): number {
  const plain = text
    .replace(new RegExp(GLYPH, 'g'), (glyph) => ` ${GLYPHS[glyph]}`)
    .replace(/⁄/g, '/')
    .replace(/\s*\/\s*/g, '/')
    .replace(/,(?=\d{3}(?:\D|$))/g, '')
    .replace(',', '.');
  return (plain.match(/[\d.]+(?:\/\d+)?/g) ?? []).reduce((total, part) => {
    const [top, bottom = '1'] = part.split('/');
    return total + Number(top) / Number(bottom);
  }, 0);
}

const FRACTIONS = [[0, 1], [1, 8], [1, 6], [1, 5], [1, 4], [1, 3], [3, 8], [1, 2], [5, 8], [2, 3], [3, 4], [5, 6], [7, 8], [1, 1]];

function formatNumber(value: number, { decimal, glyphs }: { decimal: boolean; glyphs: boolean }): string {
  if (decimal) {
    const places = value >= 10 ? 0 : value >= 1 ? 1 : 2;
    // Keeps exact values like 1.25, and rounds the rest to what a scale can show.
    return String(Number(Number.isInteger(value * 4) && value < 10 ? value.toFixed(2) : value.toFixed(places)) || Number(value.toPrecision(1)));
  }
  if (value < 0.115) return `1/${Math.round(1 / value)}`;
  if (value >= 10) {
    return Number.isInteger(value * 2) && !Number.isInteger(value)
      ? `${Math.floor(value)}${glyphs ? '½' : ' 1/2'}`
      : String(Math.round(value));
  }

  let whole = Math.floor(value);
  const rest = value - whole;
  const [top, bottom] = FRACTIONS.reduce((best, next) =>
    Math.abs(next[0] / next[1] - rest) < Math.abs(best[0] / best[1] - rest) ? next : best,
  );
  if (top === bottom) whole += 1;
  if (top === 0 || top === bottom) return String(whole);
  const fraction = `${top}/${bottom}`;
  if (glyphs) return `${whole || ''}${Object.keys(GLYPHS).find((glyph) => GLYPHS[glyph] === fraction)}`;
  return whole ? `${whole} ${fraction}` : fraction;
}

const PLURALS = ['cup', 'tablespoon', 'teaspoon', 'ounce', 'pound', 'gram', 'kilogram', 'liter', 'litre', 'pint', 'quart', 'gallon', 'stick', 'clove', 'can', 'tin', 'jar', 'bottle', 'carton', 'package', 'packet', 'pack', 'bag', 'block', 'slice', 'piece'];
const UNIT_WORD = new RegExp(`^(\\s*(?:\\([^)]*\\)\\s*)?)(${PLURALS.join('|')})(s?)(?![a-z])`, 'i');

// "1 cup" becomes "2 cups", and back.
const fixPlural = (rest: string, amount: number) =>
  rest.replace(UNIT_WORD, (_, before: string, unit: string) => before + unit + (amount > 1 ? 's' : ''));

function scaleAmount(first: string, separator: string | undefined, second: string | undefined, rest: string, factor: number) {
  const numbers = [first, second].filter((text): text is string => !!text);
  const values = numbers.map((text) => parseNumber(text) * factor);
  const style = {
    decimal:
      new RegExp(`^\\s*-?\\s*(?:${METRIC})(?![a-z])`, 'i').test(rest) ||
      numbers.some((text) => /\d[.,]\d{1,2}(?!\d)|^[.,]\d/.test(text)),
    glyphs: numbers.some((text) => new RegExp(GLYPH).test(text)),
  };
  const [low, high] = values.map((value) => formatNumber(value, style));
  const largest = values[values.length - 1];
  if (!high || low === high) return { text: low, largest };
  // "1 1/2-2 1/4" is hard to read.
  return { text: low + (/[/½¼¾⅓⅔⅛⅜⅝⅞⅕⅙⅚]/.test(low + high) && /[-–—]/.test(separator!) ? ' to ' : separator) + high, largest };
}

const isUsable = (...numbers: (string | undefined)[]) =>
  numbers.every((text) => !text || (Number.isFinite(parseNumber(text)) && parseNumber(text) > 0));

export type ScaledIngredient = {
  text: string;
  // The line mentions an amount that couldn't be changed, so the cook should check it.
  unchanged: boolean;
};

const MENTIONS_AMOUNT = new RegExp(
  `\\d|${GLYPH}|^\\s*(?:an?|one|two|three|four|five|six|half|few|some)\\b|\\b(?:handfuls?|pinch(?:es)?|dash(?:es)?|splash|drizzle|knob|dozen)\\b`,
  'i',
);

export function scaleIngredient(ingredient: string, factor: number): ScaledIngredient {
  if (factor === 1 || !(factor > 0)) return { text: ingredient, unchanged: false };
  const asWritten = { text: ingredient, unchanged: MENTIONS_AMOUNT.test(ingredient) };

  const match = ingredient.match(LEADING);
  if (!match) return asWritten;
  const [matched, prefix, first, separator, second] = match;
  let rest = ingredient.slice(matched.length);
  const unit = rest.match(new RegExp(`^\\s*${MEASURE}`, 'i'))?.[0] ?? '';

  if (
    /^0\d/.test(first) ||
    !isUsable(first, second) ||
    NOT_AN_AMOUNT.test(rest) ||
    (parseNumber(first) >= 100 && /^\s*[FC]\b/.test(rest)) ||
    DIMENSIONS.test(rest) ||
    (EQUIPMENT.test(ingredient) && !unit)
  ) {
    return asWritten;
  }

  // "28 oz can tomatoes" means one can, so it's the number of cans that changes, not their size.
  if (SIZE.test(rest)) {
    const count = formatNumber(factor, { decimal: false, glyphs: false });
    return { text: `${count} × ${ingredient.trim()}`, unchanged: false };
  }

  // Scales an amount and makes the unit after it match, like "1 cup" to "2 cups".
  const scaleMatch = (amount: string, [a, separatorText, b]: (string | undefined)[], after: string, unitWord = '') => {
    if (!isUsable(a, b)) return amount + unitWord;
    const scaled = scaleAmount(a!, separatorText, b, unitWord + after, factor);
    return scaled.text + fixPlural(unitWord, scaled.largest);
  };

  // Brackets can hold the same amount in other units, like "1 cup (240 ml)" or "3 onions (about 1 lb)".
  // They can also hold the size of each, like "2 (14 oz) cans", which doesn't change.
  rest = rest.replace(/\(([^)]*)\)/g, (whole, inside: string, offset: number) => {
    const before = rest.slice(0, offset);
    const isTotal =
      (unit && before.trim() === unit.trim()) ||
      ENDS_WITH_FURTHER_AMOUNT.test(before) ||
      /\bdivided\s*$/i.test(before) ||
      (TOTAL_IN_BRACKETS.test(inside) && !new RegExp(`${CONTAINER}\\s*$`, 'i').test(before));
    if (!isTotal || SIZE_OF_EACH.test(inside)) return whole;

    // "about 3 ripe bananas"
    const counted = inside.match(new RegExp(`${TOTAL_IN_BRACKETS.source}\\s*${AMOUNT}(?![\\d/⁄])`, 'i'));
    const after = counted ? inside.slice(counted[0].length) : '';
    if (counted && !NOT_AN_AMOUNT.test(after) && !new RegExp(`^\\s*${MEASURE}`, 'i').test(after)) {
      const [matchedText, a, b, c] = counted;
      const amount = matchedText.slice(matchedText.length - (a + (b ?? '') + (c ?? '')).length);
      return `(${matchedText.slice(0, -amount.length)}${scaleMatch(amount, [a, b, c], after)}${after})`;
    }
    return `(${inside.replace(AMOUNTS_IN_BRACKETS, (text, a, b, c, unitWord: string) =>
      scaleMatch(text.slice(0, -unitWord.length), [a, b, c], '', unitWord),
    )})`;
  });

  // "1 lb 4 oz"
  if (unit) {
    const nextAmount = new RegExp(`^(\\s+)${AMOUNT}(\\s*${MEASURE})`, 'i');
    rest = unit + rest.slice(unit.length).replace(nextAmount, (text, space: string, a, b, c, unitWord: string) =>
      space + scaleMatch(text.slice(space.length, -unitWord.length), [a, b, c], '', unitWord),
    );
  }

  // "1 cup plus 2 tbsp", "200g/7oz"
  const further = (pattern: RegExp, hasUnit: boolean) => {
    const source = rest;
    rest = source.replace(pattern, (text, joiner: string, a, b, c, ...others) => {
      const unitWord: string = hasUnit ? others[0] : '';
      const offset: number = others[hasUnit ? 1 : 0];
      const before = source.slice(0, offset);
      const inBrackets = before.lastIndexOf('(') > before.lastIndexOf(')');
      const after = source.slice(offset + text.length);
      if (inBrackets || SIZE.test(unitWord + after) || NOT_AN_AMOUNT.test(unitWord + after)) return text;
      return joiner + scaleMatch(text.slice(joiner.length, text.length - unitWord.length), [a, b, c], after, unitWord);
    });
  };
  further(FURTHER_AMOUNT, true);
  further(FURTHER_COUNT, false);

  const { text, largest } = scaleAmount(first, separator, second, rest, factor);
  if (largest >= 1) rest = rest.replace(/^ an? /, ' '); // "1/2 a lemon" doubles to "1 lemon"
  return { text: prefix + text + fixPlural(rest, largest), unchanged: false };
}
