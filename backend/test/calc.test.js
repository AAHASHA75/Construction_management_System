import test from 'node:test';
import assert from 'node:assert';
import { salary } from '../src/calc.js';
test('units, wage and advance are counted once', () => {
  const s = salary(['full', 'half', 'extra', 'absent'].map(type => ({ type, wage: 800 })),
    [{ kind: 'salary', amount: 1000 }, { kind: 'advance', amount: 500 }]);
  assert.deepEqual([s.units, s.earned, s.balance], [3, 2400, 900]);
});
test('overpaid balance carries forward', () => assert.equal(salary([], [], -200).balance, -200));
