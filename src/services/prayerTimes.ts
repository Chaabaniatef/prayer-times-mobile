import {
  HighLatRule,
  Language,
  LABELS,
  ORDER,
  PrayerEngine,
  Presets,
} from '../engine/prayerEngine';

export type PrayerKey = (typeof ORDER)[number];

export interface Place {
  lat: number;
  lng: number;
  /** Fuseau IANA, ex. 'Africa/Tunis' ou 'Europe/Paris'. */
  tz: string;
  /** Altitude en mètres (utile pour la méthode TUNISIA). */
  elevation?: number;
}

export interface CalcSettings {
  /** Clé de Presets, ex. 'TUNISIA', 'UOIF', 'MWL'. */
  method: string;
  asrFactor?: 1 | 2;
  highLatRule?: `${HighLatRule}`;
  /** Ajustements manuels en minutes, par prière. */
  adjustments?: Partial<Record<PrayerKey, number>>;
}

export interface PrayerTime {
  key: PrayerKey;
  /** Heure locale affichable « HH:MM », ou null si elle n'existe pas ce jour-là. */
  local: string | null;
  /** Instant exact (pour les notifications), ou null. */
  at: Date | null;
}

/**
 * Calcule les horaires d'une journée (date locale « AAAA-MM-JJ ») pour un lieu.
 * Le moteur rend des chaînes « HH:MM » ; on les convertit ici en instants.
 */
export function prayerTimesFor(place: Place, date: string, settings: CalcSettings): PrayerTime[] {
  const params = Presets[settings.method];
  if (!params) throw new Error(`Méthode inconnue : ${settings.method}`);

  const engine = new PrayerEngine(params, Language.ENGLISH, {
    elevation: place.elevation ?? 0,
    asrFactor: settings.asrFactor,
    highLatRule: (settings.highLatRule as HighLatRule | undefined) ?? HighLatRule.ANGLE_BASED,
  });
  const raw = engine.calculate(place.lat, place.lng, place.tz, date);
  const labels = LABELS[Language.ENGLISH];
  const [y, mo, d] = date.split('-').map(Number);
  // Même décalage que celui utilisé par le moteur (midi local).
  const offsetH = PrayerEngine.utcOffset(place.tz, y, mo, d);

  let previousMinutes = -1;
  return ORDER.map((key) => {
    const value = raw[labels[key]];
    if (value == null) return { key, local: null, at: null };

    let minutes = toMinutes(value) + (settings.adjustments?.[key] ?? 0);
    // Une heure plus petite que la précédente (Icha ou Minuit après 00:00) tombe le lendemain.
    if (minutes < previousMinutes) minutes += 24 * 60;
    previousMinutes = minutes;

    const at = new Date(Date.UTC(y, mo - 1, d, 0, minutes) - offsetH * 3_600_000);
    return { key, local: fromMinutes(minutes), at };
  });
}

/** Prochaine prière obligatoire (hors Imsak, Chourouk et Minuit) après `now`. */
export function nextPrayer(times: PrayerTime[], now: Date): PrayerTime | undefined {
  const fard: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  return times.find((t) => fard.includes(t.key) && t.at !== null && t.at > now);
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function fromMinutes(total: number): string {
  const m = ((total % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
