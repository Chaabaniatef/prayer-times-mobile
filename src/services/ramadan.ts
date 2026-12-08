/**
 * Mode Ramadan : compte à rebours vers l'iftar (Maghreb) pendant le jeûne,
 * puis vers l'imsak (début du jeûne) le soir et la nuit, et rappel du shour.
 */
import type { HijriDate } from './hijri';
import type { PrayerTime } from './prayerTimes';
import type { Settings } from '../storage/settings';

export const RAMADAN_MONTH = 9;

/** Le mode Ramadan est-il actif pour cette date hégirienne ? */
export function ramadanActive(mode: Settings['ramadan'], hijri: HijriDate): boolean {
  return mode === 'on' || (mode === 'auto' && hijri.month === RAMADAN_MONTH);
}

export interface RamadanState {
  /** 'fasting' : entre l'imsak et l'iftar ; 'night' : le soir et la nuit. */
  phase: 'fasting' | 'night';
  /** Prochain repère : l'iftar (Maghreb) ou l'imsak. */
  target: 'iftar' | 'imsak';
  at: Date;
  local: string;
  /** Horaires de l'imsak et de l'iftar à afficher (ceux du jeûne en cours ou du prochain). */
  imsak: string;
  iftar: string;
}

const find = (times: PrayerTime[], k: PrayerTime['key']) => times.find((t) => t.key === k && t.at && t.local);

/** Où en est-on dans la journée de jeûne ? `tomorrow` sert après le Maghreb. */
export function ramadanState(today: PrayerTime[], tomorrow: PrayerTime[], now: Date): RamadanState | null {
  const imsak = find(today, 'imsak');
  const iftar = find(today, 'maghrib');
  if (!imsak || !iftar) return null;
  const n = now.getTime();
  if (n < imsak.at!.getTime()) {
    return { phase: 'night', target: 'imsak', at: imsak.at!, local: imsak.local!, imsak: imsak.local!, iftar: iftar.local! };
  }
  if (n < iftar.at!.getTime()) {
    return { phase: 'fasting', target: 'iftar', at: iftar.at!, local: iftar.local!, imsak: imsak.local!, iftar: iftar.local! };
  }
  const nextImsak = find(tomorrow, 'imsak');
  const nextIftar = find(tomorrow, 'maghrib');
  if (!nextImsak || !nextIftar) return null;
  return { phase: 'night', target: 'imsak', at: nextImsak.at!, local: nextImsak.local!, imsak: nextImsak.local!, iftar: nextIftar.local! };
}

/** Rappels du shour : X minutes avant l'imsak des jours de ramadan. */
export function suhoorAlerts(days: { times: PrayerTime[]; ramadan: boolean }[], beforeMin: number, now: Date): { at: Date; imsak: string }[] {
  if (beforeMin <= 0) return [];
  const out: { at: Date; imsak: string }[] = [];
  for (const d of days) {
    if (!d.ramadan) continue;
    const imsak = find(d.times, 'imsak');
    if (!imsak) continue;
    const at = new Date(imsak.at!.getTime() - beforeMin * 60_000);
    if (at > now) out.push({ at, imsak: imsak.local! });
  }
  return out;
}
