import { planAlerts, IOS_PENDING_LIMIT } from '../src/services/notifications';
import { prayerTimesFor } from '../src/services/prayerTimes';
import { DEFAULT_SETTINGS } from '../src/storage/settings';

const tunis = { lat: 36.8, lng: 10.183, tz: 'Africa/Tunis' };
const days = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16'].map((d) =>
  prayerTimesFor(tunis, d, { method: 'TUNISIA' }),
);
const now = new Date('2026-12-07T11:42:00Z'); // 12:42 à Tunis

test('ne dépasse jamais la limite iOS, même avec un rappel avant', () => {
  const plan = planAlerts(days, DEFAULT_SETTINGS.alerts, 10, now);
  expect(plan.length).toBeLessThanOrEqual(IOS_PENDING_LIMIT - 4);
});

test('commence par la prochaine prière et respecte les prières désactivées', () => {
  const plan = planAlerts(days, { ...DEFAULT_SETTINGS.alerts, dhuhr: 'off' }, 0, now);
  expect(plan[0].key).toBe('asr');
  expect(plan[0].local).toBe('14:45');
  expect(plan.some((a) => a.key === 'dhuhr')).toBe(false);
  expect(plan.every((a, i) => i === 0 || a.at >= plan[i - 1].at)).toBe(true);
});

test('rappel X minutes avant', () => {
  const plan = planAlerts(days, DEFAULT_SETTINGS.alerts, 15, now);
  expect(plan[0]).toMatchObject({ key: 'asr', early: true });
  expect(plan[1]).toMatchObject({ key: 'asr', early: false });
  expect(plan[1].at.getTime() - plan[0].at.getTime()).toBe(15 * 60_000);
});
