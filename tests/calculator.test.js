'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calculate, CalculationError } = require('../src/calculator');
for (const [expression, expected] of [
  ['2+2', 4], ['2+3*4', 14], ['(2+3)*4', 20], ['8/2-1', 3],
  ['-2 + +3', 1], ['.5+1.25', 1.75], ['2.', 2], ['-(3+2)', -5],
  ['10-2-3', 5], ['20/2/2', 5], [' 2 + 2 ', 4], ['1+-2', -1]
]) test(`cálculo ${expression}`, () => assert.equal(calculate(expression), expected));
for (const expression of [
  '', ' ', null, ['2+2'], 'process.version', 'Math.sqrt(4)', '1;2', '[1,2]',
  '2**3', '1//2', '1/**/+2', '1/0', '0/0', '(2+3', '2+3)', '2 3',
  '2\n+3', '1e3', '2+'.repeat(130), '('.repeat(33) + '1' + ')'.repeat(33),
  '9'.repeat(257)
]) test(`rejeição ${JSON.stringify(expression).slice(0,60)}`, () => {
  assert.throws(() => calculate(expression), CalculationError);
});
