/**
 * « Le ciel de Tunisie » : l'écran prend la couleur du ciel du moment.
 * Chaque période a un dégradé vertical (haut -> horizon) et un ton pour le bandeau des horaires.
 * Voir docs/IDENTITE-VISUELLE.md.
 */
import type { PrayerTime } from '../services/prayerTimes';

export type SkyPeriod = 'night' | 'fajr' | 'morning' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface Sky {
  /** Couleurs du haut vers l'horizon. */
  colors: [string, string, ...string[]];
  /** Positions des couleurs (0 à 1). */
  locations: [number, number, ...number[]];
  /** Ton du bandeau des horaires posé en bas : clair (texte foncé) ou sombre (texte blanc). */
  sheet: 'light' | 'dark';
}

export const SKIES: Record<SkyPeriod, Sky> = {
  night: { colors: ['#060A22', '#111A45', '#26336F'], locations: [0, 0.55, 1], sheet: 'dark' },
  fajr: { colors: ['#201A55', '#4B3A86', '#B4708F', '#EFA48A'], locations: [0, 0.45, 0.8, 1], sheet: 'dark' },
  morning: { colors: ['#1B66B3', '#3D8ED2', '#9FD3F2', '#D9EFF8'], locations: [0, 0.5, 0.82, 1], sheet: 'light' },
  dhuhr: { colors: ['#0E5DB0', '#2E8FD6', '#8FD3F0', '#F3E2C0'], locations: [0, 0.45, 0.78, 1], sheet: 'light' },
  asr: { colors: ['#1E5A93', '#3C7FB4', '#E9B872', '#E79A55'], locations: [0, 0.48, 0.84, 1], sheet: 'light' },
  maghrib: { colors: ['#24184F', '#6E3470', '#E0675A', '#F6AE63'], locations: [0, 0.42, 0.8, 1], sheet: 'dark' },
  isha: { colors: ['#0B1235', '#1F2B66', '#3B3F86'], locations: [0, 0.6, 1], sheet: 'dark' },
};

/** Couleurs fixes autour du ciel. Le texte posé sur le ciel est toujours blanc. */
export const ui = {
  onSky: '#FFFFFF',
  sun: '#FFE29A',
  sheetLight: { background: 'rgba(255,255,255,0.25)', text: '#0D2B4A', activeBg: '#0D2B4A', activeText: '#FFFFFF' },
  sheetDark: { background: 'rgba(255,255,255,0.11)', text: '#FFFFFF', activeBg: '#FFFFFF', activeText: '#1A1747' },
  card: { background: 'rgba(255,255,255,0.85)', title: '#1B66B3', text: '#0D2B4A', muted: '#4A5D73', switchOn: '#1B66B3' },
} as const;

/** Période du ciel à l'instant `now`, d'après les horaires du jour. */
export function skyPeriod(times: PrayerTime[], now: Date): SkyPeriod {
  const at = (k: PrayerTime['key']) => times.find((t) => t.key === k)?.at?.getTime();
  const n = now.getTime();
  const steps: [PrayerTime['key'], SkyPeriod][] = [
    ['midnight', 'night'],
    ['isha', 'isha'],
    ['maghrib', 'maghrib'],
    ['asr', 'asr'],
    ['dhuhr', 'dhuhr'],
    ['sunrise', 'morning'],
    ['fajr', 'fajr'],
  ];
  for (const [key, period] of steps) {
    const t = at(key);
    if (t !== undefined && n >= t) return period;
  }
  return 'night'; // avant le Fajr
}

/** Découpe une durée en heures et minutes (arrondi à la minute supérieure, comme un compte à rebours). */
export function countdown(from: Date, to: Date): { hours: number; minutes: number; seconds: number } {
  const total = Math.max(0, Math.ceil((to.getTime() - from.getTime()) / 1000));
  return { hours: Math.floor(total / 3600), minutes: Math.floor(total / 60) % 60, seconds: total % 60 };
}
