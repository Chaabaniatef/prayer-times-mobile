import fixture from './fixtures/meteo-tn-tunis-2026.json';
import { nextPrayer, prayerTimesFor } from '../src/services/prayerTimes';

const toMin = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));

describe('exactitude contre meteo.tn (INM), Tunis 2026', () => {
  const place = { lat: 36.8, lng: 10.183, tz: 'Africa/Tunis', elevation: fixture.elevation };

  test.each(fixture.rows)('$date', (row) => {
    const times = prayerTimesFor({ ...place, lat: row.lat, lng: row.lng }, row.date, { method: 'TUNISIA' });
    const get = (k: string) => times.find((t) => t.key === k)!.local!;
    for (const k of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const) {
      expect(Math.abs(toMin(get(k)) - toMin(row[k]))).toBeLessThanOrEqual(1);
    }
  });
});

describe('conversion en instants', () => {
  test('Paris : heure d\'été et heure d\'hiver', () => {
    const paris = { lat: 48.8566, lng: 2.3522, tz: 'Europe/Paris' };
    const summer = prayerTimesFor(paris, '2026-07-01', { method: 'UOIF' });
    const winter = prayerTimesFor(paris, '2026-12-07', { method: 'UOIF' });
    const dhuhrUtcHour = (ts: typeof summer) => ts.find((t) => t.key === 'dhuhr')!.at!.getUTCHours();
    // Midi solaire à Paris vers 11h50 UTC : 13h5x locale en été (UTC+2), 12h5x en hiver (UTC+1).
    expect(dhuhrUtcHour(summer)).toBe(11);
    expect(dhuhrUtcHour(winter)).toBe(11);
    expect(summer.find((t) => t.key === 'dhuhr')!.local!.startsWith('13:')).toBe(true);
    expect(winter.find((t) => t.key === 'dhuhr')!.local!.startsWith('12:')).toBe(true);
  });

  test('Minuit tombe le lendemain et les instants sont croissants', () => {
    const times = prayerTimesFor({ lat: 36.8, lng: 10.183, tz: 'Africa/Tunis' }, '2026-12-07', { method: 'TUNISIA' });
    const instants = times.map((t) => t.at!.getTime());
    expect([...instants].sort((a, b) => a - b)).toEqual(instants);
    expect(times.find((t) => t.key === 'midnight')!.at!.toISOString().slice(0, 10)).toBe('2026-12-07');
  });

  test('prochaine prière', () => {
    const times = prayerTimesFor({ lat: 36.8, lng: 10.183, tz: 'Africa/Tunis' }, '2026-12-07', { method: 'TUNISIA' });
    // 10:00 UTC = 11:00 à Tunis -> prochaine prière : Dohr
    expect(nextPrayer(times, new Date('2026-12-07T10:00:00Z'))?.key).toBe('dhuhr');
  });
});
