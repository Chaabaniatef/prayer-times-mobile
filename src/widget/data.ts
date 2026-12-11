/**
 * Données du widget Android, calculées à partir des réglages enregistrés (sans React ni contexte),
 * pour pouvoir être appelées en arrière-plan quand l'app est fermée.
 */
import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import fr from '../i18n/fr.json';
import { resolveLanguage, type AppLanguage } from '../i18n';
import { addDays, localDay } from '../hooks/usePrayerDay';
import { effective } from '../services/effective';
import { nextPrayer, prayerTimesFor, type PrayerKey } from '../services/prayerTimes';
import type { Settings } from '../storage/settings';
import { skyAt } from '../theme/sky';

const FARD: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const TEXTS: Record<AppLanguage, typeof fr> = { ar, en, fr };

export interface WidgetData {
  rtl: boolean;
  city: string;
  /** Date du jour, courte (« ven. 11 déc. »). */
  date: string;
  /** Prochaine prière (celle de demain après l'Icha). `title` : « Prochaine prière » (· demain). */
  next: { label: string; local: string; title: string };
  /** Après l'Icha, la ligne des horaires montre ceux de demain. */
  tomorrow: boolean;
  times: { key: PrayerKey; label: string; local: string; next: boolean; passed: boolean }[];
  /** Haut et milieu du ciel du moment (sans la lueur claire de l'horizon : texte blanc lisible). */
  sky: { from: `#${string}`; to: `#${string}`; dark: boolean };
}

export function widgetData(settings: Settings, now: Date, lang: AppLanguage = resolveLanguage(settings.language)): WidgetData {
  const tx = TEXTS[lang];
  const { place, method, enginePlace } = effective(settings);
  const calc = { method, asrFactor: settings.asrFactor, highLatRule: settings.highLatRule };
  const today = localDay(place.tz, now);
  const times = prayerTimesFor(enginePlace, today, calc);
  const tomorrowTimes = prayerTimesFor(enginePlace, addDays(today, 1), calc);
  const nextToday = nextPrayer(times, now);
  const next = nextToday ?? nextPrayer(tomorrowTimes, now);
  const tomorrow = !nextToday;
  const shown = tomorrow ? tomorrowTimes : times;
  const label = (k: PrayerKey) => (tx.prayers as Record<string, string>)[k] ?? k;
  const { sky } = skyAt(times, now, false);
  let date = '';
  try {
    date = new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric', month: 'short', timeZone: place.tz }).format(now);
  } catch {
    date = today;
  }

  return {
    rtl: lang === 'ar',
    city: lang === 'ar' && place.nameAr ? place.nameAr : place.name,
    date,
    next: {
      label: next ? label(next.key) : '',
      local: next?.local ?? '',
      title: tomorrow ? `${tx.today.next} · ${tx.today.tomorrow}` : tx.today.next,
    },
    tomorrow,
    times: FARD.map((k) => {
      const t = shown.find((x) => x.key === k);
      return {
        key: k, label: label(k), local: t?.local ?? '—',
        next: next?.key === k && !!next?.at && !!t?.at && next.at.getTime() === t.at.getTime(),
        passed: !!t?.at && t.at <= now,
      };
    }),
    sky: { from: sky.colors[0] as `#${string}`, to: sky.colors[1] as `#${string}`, dark: sky.sheet === 'dark' },
  };
}
