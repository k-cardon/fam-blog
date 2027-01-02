import assert from 'node:assert/strict';
import test from 'node:test';
// @ts-ignore: Node needs the extension to run this file directly.
import { scaleIngredient } from './scaleIngredient.ts';

function check(name: string, factor: number, cases: [written: string, expected: string][]) {
  test(name, () => {
    for (const [written, expected] of cases) assert.equal(scaleIngredient(written, factor).text, expected, written);
  });
}

check('whole numbers, decimals and fractions', 2, [
  ['3 eggs', '6 eggs'],
  ['1.5 lb beef', '3 lb beef'],
  ['.5 oz yeast', '1 oz yeast'],
  ['1/2 cup sugar', '1 cup sugar'],
  ['3/4 cup milk', '1 1/2 cups milk'],
  ['1 1/2 cups flour', '3 cups flour'],
  ['1 and 1/2 cups flour', '3 cups flour'],
  ['1-1/2 cups flour', '3 cups flour'],
  ['½ tsp salt', '1 tsp salt'],
  ['1½ cups flour', '3 cups flour'],
  ['1 ¼ cups flour', '2½ cups flour'],
  ['1⁄3 cup oil', '2/3 cup oil'],
  ['1,000 g flour', '2000 g flour'],
  ['1,5 dl cream', '3 dl cream'],
  ['400g beans', '800g beans'],
  ['3 c. sugar', '6 c. sugar'],
  ['2T butter', '4T butter'],
  ['2 dozen rolls', '4 dozen rolls'],
  ['12', '24'],
]);

check('halves', 0.5, [
  ['1 cup milk', '1/2 cup milk'],
  ['2 cups milk', '1 cup milk'],
  ['3 cups milk', '1 1/2 cups milk'],
  ['3/4 cup milk', '3/8 cup milk'],
  ['1/8 tsp nutmeg', '1/16 tsp nutmeg'],
  ['1/3 cup oil', '1/6 cup oil'],
  ['⅓ cup oil', '⅙ cup oil'],
  ['1 2/3 cups oil', '5/6 cup oil'],
  ['¾ cup milk', '⅜ cup milk'],
  ['3 eggs', '1 1/2 eggs'],
  ['25 g butter', '13 g butter'],
  ['5 g yeast', '2.5 g yeast'],
  ['1.5 lb beef', '0.75 lb beef'],
  ['21 olives', '10 1/2 olives'],
]);

check('thirds stay as kitchen fractions', 4 / 3, [
  ['1 cup flour', '1 1/3 cups flour'],
  ['1/2 cup flour', '2/3 cup flour'],
  ['3/4 cup flour', '1 cup flour'],
  ['100 g sugar', '133 g sugar'],
  ['3 eggs', '4 eggs'],
]);

check('ranges', 2, [
  ['2-3 cloves garlic', '4-6 cloves garlic'],
  ['2 – 3 carrots', '4 – 6 carrots'],
  ['2 to 3 tbsp water', '4 to 6 tbsp water'],
  ['1 or 2 chilies', '2 or 4 chilies'],
  ['1/2-3/4 cup stock', '1 to 1 1/2 cups stock'],
  ['1-1 1/2 cups stock', '2-3 cups stock'],
  ['200-250g rice', '400-500g rice'],
]);

check('a count of packages changes, but not their size', 2, [
  ['2 (14 oz) cans tomatoes', '4 (14 oz) cans tomatoes'],
  ['1 (14 oz) can tomatoes', '2 (14 oz) cans tomatoes'],
  ['1 14-oz can tomatoes', '2 14-oz can tomatoes'],
  ['2 14.5 oz cans tomatoes', '4 14.5 oz cans tomatoes'],
  ['2 x 400g tins chickpeas', '4 x 400g tins chickpeas'],
  ['2 400g tins chickpeas', '4 400g tins chickpeas'],
  ['1 can (15 oz) beans', '2 cans (15 oz) beans'],
  ['1 package (8 oz) cream cheese', '2 packages (8 oz) cream cheese'],
  ['8 (6-inch) tortillas', '16 (6-inch) tortillas'],
  ['2 chicken breasts (about 6 oz each)', '4 chicken breasts (about 6 oz each)'],
  ['2 cans (about 14 oz) beans', '4 cans (about 14 oz) beans'],
  ['1 (1/4 ounce) package yeast', '2 (1/4 ounce) packages yeast'],
  ['8 oz. package cream cheese', '2 × 8 oz. package cream cheese'],
  ['2 chicken breasts (6 oz each)', '4 chicken breasts (6 oz each)'],
  ['28 oz can crushed tomatoes', '2 × 28 oz can crushed tomatoes'],
  ['800g / 28 oz can crushed tomato', '2 × 800g / 28 oz can crushed tomato'],
  ['400g tin of beans', '2 × 400g tin of beans'],
  ['15-ounce can pumpkin', '2 × 15-ounce can pumpkin'],
  ['2-inch piece ginger', '2 × 2-inch piece ginger'],
  ['1 2-inch piece ginger', '2 2-inch piece ginger'],
  ['9-inch pie crust', '2 × 9-inch pie crust'],
  ['4-pound chicken', '2 × 4-pound chicken'],
]);

check('the same amount in other units changes too', 2, [
  ['1 cup (240 ml) milk', '2 cups (480 ml) milk'],
  ['1 stick (1/2 cup) butter', '2 sticks (1 cup) butter'],
  ['1 cup (4 oz/113g) cheese', '2 cups (8 oz/226g) cheese'],
  ['3 large potatoes (about 1 lb)', '6 large potatoes (about 2 lb)'],
  ['3 bananas (about 1 1/2 cups mashed)', '6 bananas (about 3 cups mashed)'],
  ['1 and 1/2 cups (345g) mashed bananas (about 3–4 ripe bananas)', '3 cups (690g) mashed bananas (about 6–8 ripe bananas)'],
  ['2 sprigs thyme (or 1/2 tsp dried thyme)', '4 sprigs thyme (or 1 tsp dried thyme)'],
  ['2 lemons (or 1 cup juice)', '4 lemons (or 2 cups juice)'],
  ['optional: 3/4 cup (90g) pecans, or 1 cup (180g) chips', 'optional: 1 1/2 cups (180g) pecans, or 2 cups (360g) chips'],
  ['1 egg plus 2 yolks', '2 egg plus 4 yolks'],
  ['1 cup sugar, divided (1/2 cup and 1/2 cup)', '2 cups sugar, divided (1 cup and 1 cup)'],
  ['1 lb / 500g beef', '2 lb / 1000g beef'],
  ['1/2 cup (8 Tbsp; 113g) butter', '1 cup (16 Tbsp; 226g) butter'],
  ['200g/7oz flour', '400g/14oz flour'],
  ['1 cup plus 2 tbsp flour', '2 cups plus 4 tbsp flour'],
  ['1 cup + 2 tablespoons flour', '2 cups + 4 tablespoons flour'],
  ['1 lb 4 oz beef', '2 lb 8 oz beef'],
  ['1 tsp dried or 1 tbsp fresh thyme', '2 tsp dried or 2 tbsp fresh thyme'],
  ['1 cup coconut milk (from 1 14-oz can)', '2 cups coconut milk (from 1 14-oz can)'],
]);

check('numbers that describe the ingredient do not change', 2, [
  ['1 cup 2% milk', '2 cups 2% milk'],
  ['2 cups water (110°F)', '4 cups water (110°F)'],
  ['1 cup water at 105-115 F', '2 cups water at 105-115 F'],
  ['2 carrots, cut into 1/2-inch pieces', '4 carrots, cut into 1/2-inch pieces'],
  ['1 cup rice, soaked 30 minutes', '2 cups rice, soaked 30 minutes'],
  ['1 tsp sugar (see Note 3)', '2 tsp sugar (see Note 3)'],
  ['2 tbsp butter ($0.20)', '4 tbsp butter ($0.20)'],
  ['2 steaks (about 5 minutes a side)', '4 steaks (about 5 minutes a side)'],
  ['1/4 cup pan drippings', '1/2 cup pan drippings'],
  ['1 tsp 5-spice powder', '2 tsp 5-spice powder'],
]);

check('words before the amount', 2, [
  ['About 3 cups stock', 'About 6 cups stock'],
  ['Juice of 1 lemon', 'Juice of 2 lemon'],
  ['Juice of 1/2 a lemon', 'Juice of 1 lemon'],
  ['Zest from 2 limes', 'Zest from 4 limes'],
]);

test('some lines stay exactly as written, and say so', () => {
  for (const written of [
    'A handful of parsley', 'One onion', 'Pinch of salt', 'Salt, 1 tsp', '2% milk', '70% dark chocolate, chopped',
    '350°F oven', '350 degrees', '350 F oven', '9x13 pan', '9 x 13-inch baking dish', '1 9-inch springform pan', '5-spice powder',
    '00 flour', '1:1 gluten-free flour', '10 minute rice', '1. Flour', '1/0 cup flour', '0 eggs',
  ]) {
    assert.deepEqual(scaleIngredient(written, 2), { text: written, unchanged: true }, written);
  }
  for (const written of ['Salt', 'Olive oil, for frying', 'For the sauce:', '']) {
    assert.deepEqual(scaleIngredient(written, 2), { text: written, unchanged: false }, written);
  }
});

test('the original amount leaves the text untouched', () => {
  for (const written of ['1,000  g flour', '1-1/2 cups', '  2 eggs ', '33/7 cups']) {
    assert.deepEqual(scaleIngredient(written, 1), { text: written, unchanged: false });
  }
});

test('results stay close to the exact amount', () => {
  for (const factor of [1 / 6, 1 / 3, 0.75, 7 / 6, 1.6, 5]) {
    for (const amount of [0.5, 1, 2, 3, 8, 25]) {
      const { text } = scaleIngredient(`${amount === 0.5 ? '1/2' : amount} cups flour`, factor);
      const value = text.split(' cup')[0].split(' ').reduce((sum: number, part: string) => {
        const [top, bottom = 1] = part.split('/').map(Number);
        return sum + top / bottom;
      }, 0);
      assert.ok(Math.abs(value - amount * factor) <= Math.max(0.07, amount * factor * 0.05), `${amount} x ${factor} gave ${text}`);
    }
  }
});
