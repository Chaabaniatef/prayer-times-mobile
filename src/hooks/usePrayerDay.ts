import { useMemo } from 'react';

import { prayerTimesFor, type PrayerTime } from '../services/prayerTimes';
import { useSettings } from '../state/settings';
import { skyAt, type Sky, type SkyPeriod } from '../theme/sky';
import { useNow } from './useNow';

/** Date locale AAAA-MM-JJ d'un instant dans un fuseau. */
export function localDay(tz: string, at: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(at);
}

/** Décale une date AAAA-MM-JJ de n jours. */
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** Horaires du jour, ciel du moment et heure courante, d'après les réglages. */
export function usePrayerDay(tickMs = 30_000): { now: Date; day: string; times: PrayerTime[]; period: SkyPeriod; sky: Sky; method: string; refresh: () => void } {
  const { now, refresh } = useNow(tickMs);
  const { enginePlace, method, settings } = useSettings();
  const day = localDay(enginePlace.tz, now);
  const times = useMemo(
    () => prayerTimesFor(enginePlace, day, { method, asrFactor: settings.asrFactor, highLatRule: settings.highLatRule }),
    [enginePlace, day, method, settings.asrFactor, settings.highLatRule],
  );
  const { period, sky } = skyAt(times, now, settings.animatedSky);
  return { now, day, times, period, sky, method, refresh };
}
