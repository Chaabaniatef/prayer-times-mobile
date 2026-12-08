import { prayerTimesFor } from '../src/services/prayerTimes';
import { blendSkies, countdown, sampleSky, skyAt, skyPeriod, SKIES } from '../src/theme/sky';

const times = prayerTimesFor({ lat: 36.8, lng: 10.183, tz: 'Africa/Tunis' }, '2026-12-07', { method: 'TUNISIA' });
// Heures de Tunis (UTC+1) converties en UTC.
const at = (hhmm: string) => new Date(`2026-12-07T${hhmm}:00+01:00`);

describe('ciel du moment (Tunis, 7 décembre 2026)', () => {
  test.each([
    ['04:00', 'night'],
    ['06:05', 'fajr'],
    ['09:10', 'morning'],
    ['12:42', 'dhuhr'],
    ['15:30', 'asr'],
    ['17:20', 'maghrib'],
    ['19:30', 'isha'],
    ['23:59', 'isha'],
  ])('%s -> %s', (hhmm, expected) => {
    expect(skyPeriod(times, at(hhmm))).toBe(expected);
  });

  test('après minuit (milieu de la nuit) -> nuit', () => {
    expect(skyPeriod(times, new Date('2026-12-08T00:30:00+01:00'))).toBe('night');
  });
});

test('compte à rebours', () => {
  expect(countdown(at('12:42'), at('14:45'))).toEqual({ hours: 2, minutes: 3, seconds: 0 });
  expect(countdown(new Date(at('14:44').getTime() + 15_500), at('14:45'))).toEqual({ hours: 0, minutes: 0, seconds: 45 });
  expect(countdown(at('14:44'), at('14:45'))).toEqual({ hours: 0, minutes: 1, seconds: 0 });
});

test('mélange de deux ciels', () => {
  expect(sampleSky(SKIES.night, 0)).toBe('#060A22');
  expect(sampleSky(SKIES.night, 1)).toBe('#26336F');
  const half = blendSkies(SKIES.night, SKIES.fajr, 0.5);
  expect(half.colors).toHaveLength(6);
  expect(blendSkies(SKIES.night, SKIES.fajr, 0).colors[0]).toBe('#060A22');
  expect(blendSkies(SKIES.night, SKIES.fajr, 1).colors[0]).toBe('#201A55');
});

test('ciel animé : transition autour du Maghreb, ciel fixe ailleurs', () => {
  const times = prayerTimesFor({ lat: 36.8065, lng: 10.1815, tz: 'Africa/Tunis', elevation: 12 }, '2026-12-07', { method: 'TUNISIA' });
  const maghrib = times.find((t) => t.key === 'maghrib')!.at!;
  const at = (min: number) => new Date(maghrib.getTime() + min * 60_000);
  expect(skyAt(times, at(0), true).sky.colors).not.toEqual(SKIES.maghrib.colors);
  expect(skyAt(times, at(0), true).sky.colors).not.toEqual(SKIES.asr.colors);
  expect(skyAt(times, at(30), true).sky).toBe(SKIES.maghrib);
  expect(skyAt(times, at(0), false).sky).toBe(SKIES.maghrib);
});
