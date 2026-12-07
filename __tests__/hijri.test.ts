import { formatHijri, hijriDate, tabularHijri } from '../src/services/hijri';

test('7 décembre 2026 = 27 joumada ath-thania 1448', () => {
  const h = hijriDate(new Date('2026-12-07T12:00:00Z'), 'Africa/Tunis');
  expect(h).toEqual({ day: 27, month: 6, year: 1448 });
  expect(formatHijri(h, 'fr')).toBe('27 joumada ath-thania 1448');
  expect(formatHijri(h, 'ar')).toBe('27 جمادى الآخرة 1448 هـ');
});

test('ajustement manuel', () => {
  expect(hijriDate(new Date('2026-12-07T12:00:00Z'), 'Africa/Tunis', 1).day).toBe(28);
});

test('calendrier tabulaire (secours) à un jour près', () => {
  const t = tabularHijri(2026, 12, 7);
  expect(t.year).toBe(1448);
  expect(t.month).toBe(6);
  expect(Math.abs(t.day - 27)).toBeLessThanOrEqual(1);
});
