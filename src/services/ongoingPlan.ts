/**
 * Notification permanente (Android) : découpage du temps en segments.
 * Pendant chaque segment, la notification annonce la prochaine prière avec un compte à rebours
 * tenu par Android lui-même (chronomètre), donc exact à la seconde sans réveiller l'app.
 */
import type { PrayerKey, PrayerTime } from './prayerTimes';

const FARD: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export interface OngoingSegment {
  /** Début d'affichage (heure de la prière précédente, ou maintenant). */
  from: Date;
  /** Prière annoncée et son heure. */
  key: PrayerKey;
  at: Date;
  local: string;
}

/** Segments à partir de maintenant : le premier s'affiche tout de suite, les suivants sont programmés. */
export function planOngoing(days: PrayerTime[][], now: Date, limit = 30): OngoingSegment[] {
  const prayers = days
    .flat()
    .filter((t) => FARD.includes(t.key) && t.at && t.local)
    .sort((a, b) => a.at!.getTime() - b.at!.getTime());
  const out: OngoingSegment[] = [];
  for (let i = 0; i < prayers.length && out.length < limit; i++) {
    const p = prayers[i];
    if (p.at! <= now) continue;
    const prev = prayers[i - 1];
    const from = prev && prev.at! > now ? prev.at! : now;
    out.push({ from, key: p.key, at: p.at!, local: p.local! });
  }
  return out;
}
