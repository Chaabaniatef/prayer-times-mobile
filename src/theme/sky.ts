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

// ——— Ciel animé : transition douce d'un ciel au suivant ———

/** Durée de la transition, centrée sur l'heure de la prière (ou du lever, de minuit). */
export const BLEND_MIN = 40;
const STOPS = [0, 0.2, 0.4, 0.6, 0.8, 1];

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (c: number[]) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`.toUpperCase();

/** Couleur d'un dégradé à une position (0 = haut, 1 = horizon). */
export function sampleSky(sky: Sky, pos: number): string {
  const { colors, locations } = sky;
  if (pos <= locations[0]) return colors[0];
  for (let i = 1; i < colors.length; i++) {
    if (pos <= locations[i]) {
      const f = (pos - locations[i - 1]) / (locations[i] - locations[i - 1] || 1);
      const a = rgb(colors[i - 1]);
      const b = rgb(colors[i]);
      return hex(a.map((v, k) => v + (b[k] - v) * f));
    }
  }
  return colors[colors.length - 1];
}

/** Mélange deux ciels (f = 0 : premier, f = 1 : second). */
export function blendSkies(a: Sky, b: Sky, f: number): Sky {
  const colors = STOPS.map((p) => {
    const ca = rgb(sampleSky(a, p));
    const cb = rgb(sampleSky(b, p));
    return hex(ca.map((v, k) => v + (cb[k] - v) * f));
  }) as Sky['colors'];
  return { colors, locations: [...STOPS] as Sky['locations'], sheet: f < 0.5 ? a.sheet : b.sheet };
}

/** Ciel à afficher : celui de la période, ou un mélange autour d'un changement de période. */
export function skyAt(times: PrayerTime[], now: Date, animated: boolean): { period: SkyPeriod; sky: Sky } {
  const period = skyPeriod(times, now);
  if (!animated) return { period, sky: SKIES[period] };
  const at = (k: PrayerTime['key']) => times.find((t) => t.key === k)?.at?.getTime();
  const changes: [PrayerTime['key'], SkyPeriod, SkyPeriod][] = [
    ['fajr', 'night', 'fajr'],
    ['sunrise', 'fajr', 'morning'],
    ['dhuhr', 'morning', 'dhuhr'],
    ['asr', 'dhuhr', 'asr'],
    ['maghrib', 'asr', 'maghrib'],
    ['isha', 'maghrib', 'isha'],
    ['midnight', 'isha', 'night'],
  ];
  const half = (BLEND_MIN / 2) * 60_000;
  const n = now.getTime();
  for (const [key, from, to] of changes) {
    const t = at(key);
    if (t === undefined || Math.abs(n - t) >= half) continue;
    const f = (n - (t - half)) / (2 * half);
    return { period, sky: blendSkies(SKIES[from], SKIES[to], f) };
  }
  return { period, sky: SKIES[period] };
}
