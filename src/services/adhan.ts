/**
 * Adhan tunisien.
 * Le son n'est pas fourni dans le dépôt (droits d'auteur) : on dépose le fichier dans assets/sounds/
 * (voir assets/sounds/README.md). app.config.ts le détecte au moment du build, l'ajoute à l'app
 * et le signale ici par `extra.adhan`. Sans fichier, l'option « Adhan » n'est pas proposée.
 */
import Constants from 'expo-constants';

export interface AdhanInfo {
  /** Fichier du son (ex. « adhan_tn.wav ») pour les prières hors Fajr. */
  main: string;
  /** Fichier du son pour le Fajr (avec « as-salâtu khayrun min an-nawm »), sinon le son principal. */
  fajr: string;
}

export function adhanInfo(): AdhanInfo | null {
  const a = (Constants.expoConfig?.extra as { adhan?: Partial<AdhanInfo> | false } | undefined)?.adhan;
  return a && typeof a.main === 'string' && typeof a.fajr === 'string' ? { main: a.main, fajr: a.fajr } : null;
}

export const adhanAvailable = (): boolean => adhanInfo() !== null;
