import assert from 'node:assert/strict';
import test from 'node:test';
// @ts-ignore: Node needs the extension to run this file directly.
import { parseYield, readServings } from './servings.ts';

test('reads the many ways sites write servings', () => {
  const cases: [unknown, number | undefined][] = [
    [4, 4], ['4', 4], ['4 servings', 4], ['Serves 4', 4], ['Serves: 4', 4], ['Serves 4-6', 4], ['4 to 6 servings', 4],
    ['Servings: 8', 8], ['Yield: 8 servings', 8], ['Makes 4', 4], ['8 generous servings', 8], ['10 people', 10],
    [['4', '4 servings'], 4], [['24', '24 cookies'], undefined], ['24 cookies', undefined], ['1 loaf', undefined],
    ['1 loaf, 12 servings', 12], ['6 cups (serves 4)', 4], ['about 2 dozen', undefined], ['', undefined],
    [null, undefined], [undefined, undefined], [{ value: 4 }, undefined], ['0', undefined], ['5000 servings', undefined],
    ['serving size 1 cup', undefined],
  ];
  for (const [input, expected] of cases) assert.equal(parseYield(input), expected, JSON.stringify(input));
});

test('checks servings before saving', () => {
  for (const blank of ['', null, undefined]) assert.equal(readServings(blank), null);
  for (const good of [1, '6', 200]) assert.equal(readServings(good), Number(good));
  for (const bad of [0, -2, 1.5, 201, 'six', {}, NaN]) assert.equal(readServings(bad), undefined);
});
