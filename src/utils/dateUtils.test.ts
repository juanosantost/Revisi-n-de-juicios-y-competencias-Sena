import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateEtapaPracticaDate, parseSenaDate } from './dateUtils.js';

test('calculateEtapaPracticaDate correctly subtracts 6 months', () => {
  assert.equal(calculateEtapaPracticaDate('2025-07-15'), '2025-01-15');
  assert.equal(calculateEtapaPracticaDate('2025-01-31'), '2024-07-31');
  assert.equal(calculateEtapaPracticaDate('15/12/2026'), '2026-06-15');
});

test('parseSenaDate handles standard formats', () => {
  const d1 = parseSenaDate('2024-05-10');
  assert.equal(d1?.getFullYear(), 2024);
  assert.equal(d1?.getMonth(), 4); // 0-indexed May
  assert.equal(d1?.getDate(), 10);

  const d2 = parseSenaDate('25/12/2023');
  assert.equal(d2?.getFullYear(), 2023);
  assert.equal(d2?.getMonth(), 11); // December
  assert.equal(d2?.getDate(), 25);
});
