import { DEFAULT_SETTINGS } from '../src/storage/settings';
import { widgetData } from '../src/widget/data';

test('widget : prochaine prière, 5 horaires, ciel du moment', () => {
  const d = widgetData(DEFAULT_SETTINGS, new Date('2026-12-07T13:00:00+01:00'), 'fr');
  expect(d.city).toBe('Tunis');
  expect(d.next.label).toBe('Asr');
  expect(d.times.map((x) => x.key)).toEqual(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']);
  expect(d.times.find((x) => x.next)?.key).toBe('asr');
  expect(d.times.find((x) => x.key === 'dhuhr')?.passed).toBe(true);
  expect(d.sky.from).toMatch(/^#/);
});

test("widget : après l'Icha, le Fajr de demain, en arabe", () => {
  const d = widgetData(DEFAULT_SETTINGS, new Date('2026-12-07T22:00:00+01:00'), 'ar');
  expect(d.rtl).toBe(true);
  expect(d.city).toBe('تونس');
  expect(d.next.label).toBe('الفجر');
  // Après l'Icha : horaires de demain, Fajr mis en avant
  expect(d.tomorrow).toBe(true);
  expect(d.times.find((x) => x.next)?.key).toBe('fajr');
  expect(d.times.find((x) => x.key === 'fajr')?.passed).toBe(false);
  expect(d.next.title).toContain('غدًا');
});
