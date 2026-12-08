import { planOngoing } from '../src/services/ongoingPlan';
import { prayerTimesFor } from '../src/services/prayerTimes';

const TUNIS = { lat: 36.8065, lng: 10.1815, tz: 'Africa/Tunis', elevation: 12 };
const day = (d: string) => prayerTimesFor(TUNIS, d, { method: 'TUNISIA' });

test('segments enchaînés : chaque prière prend le relais de la précédente', () => {
  const days = [day('2026-12-07'), day('2026-12-08')];
  const now = new Date('2026-12-07T13:00:00+01:00'); // entre Dohr et Asr
  const segs = planOngoing(days, now);
  expect(segs[0].key).toBe('asr');
  expect(segs[0].from).toEqual(now);
  expect(segs[1].key).toBe('maghrib');
  expect(segs[1].from).toEqual(segs[0].at);
  // Après l'Icha, le Fajr du lendemain
  const afterIsha = segs.find((s) => s.key === 'fajr')!;
  expect(afterIsha.from).toEqual(days[0].find((t) => t.key === 'isha')!.at);
  expect(segs.length).toBe(8);
  expect(planOngoing(days, now, 3)).toHaveLength(3);
});
