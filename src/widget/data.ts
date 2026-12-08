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
  /** Prochaine prière (celle de demain après l'Icha). */
  next: { label: string; local: string; title: string };
  times: { key: PrayerKey; label: string; local: string; next: boolean; passed: boolean }[];
  /** Haut et bas du ciel du moment. */
  sky: { from: `#${string}`; to: `#${string}`; dark: boolean };
}

export function widgetData(settings: Settings, now: Date, lang: AppLanguage = resolveLanguage(settings.language)): WidgetData {
  const tx = TEXTS[lang];
  const { place, method, enginePlace } = effective(settings);
  const calc = { method, asrFactor: settings.asrFactor, highLatRule: settings.highLatRule };
  const today = localDay(place.tz, now);
  const times = prayerTimesFor(enginePlace, today, calc);
  let next = nextPrayer(times, now);
  if (!next) next = nextPrayer(prayerTimesFor(enginePlace, addDays(today, 1), calc), now);
  const label = (k: PrayerKey) => (tx.prayers as Record<string, string>)[k] ?? k;
  const { sky } = skyAt(times, now, false);

  return {
    rtl: lang === 'ar',
    city: lang === 'ar' && place.nameAr ? place.nameAr : place.name,
    next: {
      label: next ? label(next.key) : '',
      local: next?.local ?? '',
      title: tx.widget.next,
    },
    times: FARD.map((k) => {
      const t = times.find((x) => x.key === k);
      return {
        key: k, label: label(k), local: t?.local ?? '—',
        next: next?.key === k && localDay(place.tz, next.at!) === today,
        passed: !!t?.at && t.at <= now,
      };
    }),
    sky: { from: sky.colors[0] as `#${string}`, to: sky.colors[sky.colors.length - 1] as `#${string}`, dark: sky.sheet === 'dark' },
  };
}
