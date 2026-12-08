import { prayerTimesFor } from '../src/services/prayerTimes';
import { ramadanActive, ramadanState, suhoorAlerts } from '../src/services/ramadan';

const TUNIS = { lat: 36.8065, lng: 10.1815, tz: 'Africa/Tunis', elevation: 12 };
const day = (d: string) => prayerTimesFor(TUNIS, d, { method: 'TUNISIA' });
const at = (d: string, hm: string) => new Date(`${d}T${hm}:00+01:00`);

test('actif pendant le mois de ramadan en automatique, ou forcé', () => {
  expect(ramadanActive('auto', { day: 3, month: 9, year: 1448 })).toBe(true);
  expect(ramadanActive('auto', { day: 3, month: 8, year: 1448 })).toBe(false);
  expect(ramadanActive('on', { day: 3, month: 8, year: 1448 })).toBe(true);
  expect(ramadanActive('off', { day: 3, month: 9, year: 1448 })).toBe(false);
});

test('iftar pendant le jeûne, imsak la nuit (le lendemain après le Maghreb)', () => {
  const today = day('2027-02-15');
  const tomorrow = day('2027-02-16');
  const noon = ramadanState(today, tomorrow, at('2027-02-15', '13:00'))!;
  expect(noon.target).toBe('iftar');
  expect(noon.local).toBe(today.find((t) => t.key === 'maghrib')!.local);

  const night = ramadanState(today, tomorrow, at('2027-02-15', '21:00'))!;
  expect(night.target).toBe('imsak');
  expect(night.local).toBe(tomorrow.find((t) => t.key === 'imsak')!.local);

  const early = ramadanState(today, tomorrow, at('2027-02-15', '03:00'))!;
  expect(early.target).toBe('imsak');
  expect(early.phase).toBe('night');
});

test('rappel du shour seulement les jours de ramadan', () => {
  const days = [
    { times: day('2027-02-15'), ramadan: true },
    { times: day('2027-02-16'), ramadan: false },
  ];
  const alerts = suhoorAlerts(days, 45, at('2027-02-14', '12:00'));
  expect(alerts).toHaveLength(1);
  const imsak = days[0].times.find((t) => t.key === 'imsak')!.at!;
  expect(imsak.getTime() - alerts[0].at.getTime()).toBe(45 * 60_000);
  expect(suhoorAlerts(days, 0, at('2027-02-14', '12:00'))).toHaveLength(0);
});
