import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { cityById, defaultMethodFor } from '../services/cities';
import type { Place } from '../services/prayerTimes';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type SavedPlace, type Settings } from '../storage/settings';

/** Ville utilisée tant que l'utilisateur n'a rien choisi. */
const TUNIS = cityById(2464470);
export const FALLBACK_PLACE: SavedPlace = {
  cityId: 2464470, name: 'Tunis', nameAr: 'تونس', country: 'TN',
  lat: TUNIS?.lat ?? 36.819, lng: TUNIS?.lng ?? 10.166, elevation: TUNIS?.elevation ?? 12, tz: 'Africa/Tunis',
};

interface Ctx {
  settings: Settings;
  ready: boolean;
  update: (patch: Partial<Settings>) => void;
  /** Lieu effectif (ville choisie ou Tunis par défaut). */
  place: SavedPlace;
  /** Méthode effective (choisie ou proposée pour le pays). */
  method: string;
  /** Lieu au format attendu par le moteur. */
  enginePlace: Place;
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadSettings().then((s) => { setSettings(s); setReady(true); });
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next).catch(() => undefined);
      return next;
    });
  }, []);

  const value = useMemo<Ctx>(() => {
    const place = settings.place ?? FALLBACK_PLACE;
    return {
      settings, ready, update, place,
      method: settings.method ?? defaultMethodFor(place.country),
      enginePlace: { lat: place.lat, lng: place.lng, tz: place.tz, elevation: place.elevation },
    };
  }, [settings, ready, update]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Ctx {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings doit être utilisé dans <SettingsProvider>');
  return ctx;
}
