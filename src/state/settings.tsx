import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { adhanAvailable } from '../services/adhan';
import { effective } from '../services/effective';
import type { Place } from '../services/prayerTimes';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type SavedPlace, type Settings } from '../storage/settings';

export { FALLBACK_PLACE } from '../services/effective';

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
    loadSettings(adhanAvailable()).then((s) => { setSettings(s); setReady(true); });
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next).catch(() => undefined);
      return next;
    });
  }, []);

  const value = useMemo<Ctx>(() => {
    return { settings, ready, update, ...effective(settings) };
  }, [settings, ready, update]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Ctx {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings doit être utilisé dans <SettingsProvider>');
  return ctx;
}
