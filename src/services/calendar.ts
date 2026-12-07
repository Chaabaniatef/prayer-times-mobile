/**
 * Calendrier : grille du mois grégorien, dates hégiriennes et fêtes.
 * Les dates des fêtes sont calculées (Umm al-Qura + ajustement manuel) : la date officielle
 * dépend de l'observation du croissant (voir docs/SPEC.md §3.6).
 */
import { hijriDate, type HijriDate } from './hijri';

export type EventKey = 'newYear' | 'ashura' | 'mawlid' | 'ramadan' | 'laylatAlQadr' | 'eidFitr' | 'arafah' | 'eidAdha';

const EVENTS: [month: number, day: number, key: EventKey][] = [
  [1, 1, 'newYear'],
  [1, 10, 'ashura'],
  [3, 12, 'mawlid'],
  [9, 1, 'ramadan'],
  [9, 27, 'laylatAlQadr'],
  [10, 1, 'eidFitr'],
  [12, 9, 'arafah'],
  [12, 10, 'eidAdha'],
];

export function eventFor(h: HijriDate): EventKey | null {
  return EVENTS.find(([m, d]) => m === h.month && d === h.day)?.[2] ?? null;
}

export interface CalendarDay {
  /** AAAA-MM-JJ */
  date: string;
  day: number;
  hijri: HijriDate;
  event: EventKey | null;
}

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Semaines du mois (lundi en premier), cases vides (null) avant le 1er et après le dernier jour.
 * La date hégirienne est prise à midi, dans le fuseau du lieu.
 */
export function monthGrid(year: number, month: number, tz: string, hijriOffset = 0): (CalendarDay | null)[][] {
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const firstWeekday = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7; // lundi = 0
  const cells: (CalendarDay | null)[] = Array(firstWeekday).fill(null);
  for (let d = 1; d <= days; d++) {
    const hijri = hijriDate(new Date(Date.UTC(year, month - 1, d, 12)), tz, hijriOffset);
    cells.push({ date: `${year}-${pad(month)}-${pad(d)}`, day: d, hijri, event: eventFor(hijri) });
  }
  while (cells.length % 7) cells.push(null);
  const weeks: (CalendarDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** Mois suivant ou précédent. */
export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const i = year * 12 + (month - 1) + delta;
  return { year: Math.floor(i / 12), month: (i % 12) + 1 };
}
