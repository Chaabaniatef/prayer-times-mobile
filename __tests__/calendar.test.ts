import { eventFor, monthGrid, shiftMonth } from '../src/services/calendar';

test('décembre 2026 commence un mardi (lundi en premier)', () => {
  const weeks = monthGrid(2026, 12, 'Africa/Tunis');
  expect(weeks[0][0]).toBeNull();
  expect(weeks[0][1]?.day).toBe(1);
  expect(weeks.flat().filter(Boolean)).toHaveLength(31);
  expect(weeks.every((w) => w.length === 7)).toBe(true);
});

test('date hégirienne de chaque case', () => {
  const d7 = monthGrid(2026, 12, 'Africa/Tunis').flat().find((d) => d?.day === 7);
  expect(d7?.hijri).toEqual({ day: 27, month: 6, year: 1448 });
});

test('fêtes', () => {
  expect(eventFor({ day: 1, month: 9, year: 1448 })).toBe('ramadan');
  expect(eventFor({ day: 10, month: 12, year: 1448 })).toBe('eidAdha');
  expect(eventFor({ day: 2, month: 9, year: 1448 })).toBeNull();
  // Ramadan 1448 commence en février 2027 (date calculée Umm al-Qura)
  const feb = monthGrid(2027, 2, 'Africa/Tunis').flat();
  expect(feb.some((d) => d?.event === 'ramadan')).toBe(true);
});

test('changement de mois et d\'année', () => {
  expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
  expect(shiftMonth(2027, 1, -1)).toEqual({ year: 2026, month: 12 });
});
