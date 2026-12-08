/**
 * Réglages de l'utilisateur, enregistrés sur le téléphone uniquement (AsyncStorage).
 * Le schéma est versionné pour pouvoir le faire évoluer (voir docs/SPEC.md §6).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export type FardKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
/** 'default' = bip du téléphone ; 'adhan' = adhan tunisien, si le son est inclus dans l'app (voir assets/sounds/README.md). */
export type AlertKind = 'off' | 'default' | 'adhan';

export interface SavedPlace {
  /** Ville de la base (id GeoNames) ou position GPS. */
  cityId?: number;
  name: string;
  nameAr?: string;
  country: string;
  lat: number;
  lng: number;
  elevation: number;
  tz: string;
}

export interface Settings {
  version: 1;
  language: 'system' | 'ar' | 'fr' | 'en';
  locationMode: 'gps' | 'city';
  place: SavedPlace | null;
  /** null = méthode proposée pour le pays de la ville. */
  method: string | null;
  asrFactor: 1 | 2;
  highLatRule: 'none' | 'angle_based' | 'one_seventh' | 'middle_of_night';
  hijriOffset: -2 | -1 | 0 | 1 | 2;
  alerts: Record<FardKey, AlertKind>;
  remindBeforeMin: 0 | 5 | 10 | 15 | 30;
  animatedSky: boolean;
  /** Mode Ramadan : automatique pendant le mois de ramadan, forcé ou désactivé. */
  ramadan: 'auto' | 'on' | 'off';
  /** Rappel du shour X minutes avant l'imsak (0 = pas de rappel). Seulement en mode Ramadan. */
  suhoorBeforeMin: 0 | 30 | 45 | 60;
  /** Taille du texte dans l'app (en plus du réglage du téléphone). */
  textScale: 1 | 1.15 | 1.3;
  /** Android : notification permanente avec le compte à rebours de la prochaine prière. */
  ongoing: boolean;
  onboarded: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  version: 1,
  language: 'system',
  locationMode: 'city',
  place: null,
  method: null,
  asrFactor: 1,
  highLatRule: 'angle_based',
  hijriOffset: 0,
  alerts: { fajr: 'default', dhuhr: 'default', asr: 'default', maghrib: 'default', isha: 'default' },
  remindBeforeMin: 0,
  animatedSky: true,
  ramadan: 'auto',
  suhoorBeforeMin: 45,
  textScale: 1,
  ongoing: true,
  onboarded: false,
};

const KEY = 'settings';

/**
 * Fusionne des réglages lus (éventuellement anciens ou partiels) avec les valeurs par défaut.
 * `adhanAvailable` : false si l'app ne contient pas le son d'adhan ; un réglage « adhan » devient alors un bip.
 */
export function migrate(raw: unknown, adhanAvailable = true): Settings {
  if (!raw || typeof raw !== 'object') return DEFAULT_SETTINGS;
  const r = raw as Partial<Settings>;
  const alerts = { ...DEFAULT_SETTINGS.alerts, ...(r.alerts ?? {}) };
  if (!adhanAvailable) for (const k of Object.keys(alerts) as FardKey[]) if (alerts[k] === 'adhan') alerts[k] = 'default';
  return { ...DEFAULT_SETTINGS, ...r, alerts, version: 1 };
}

export async function loadSettings(adhanAvailable = true): Promise<Settings> {
  try {
    const s = await AsyncStorage.getItem(KEY);
    return migrate(s ? JSON.parse(s) : null, adhanAvailable);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(s: Settings): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(s));
}
