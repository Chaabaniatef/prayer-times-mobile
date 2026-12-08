/**
 * Enregistre la dernière erreur JavaScript fatale, de façon synchrone (avant que l'app ne se ferme),
 * pour l'afficher au lancement suivant. Sans cela, un plantage en version APK ne laisse aucune trace.
 * Rien ne quitte le téléphone.
 */
import Storage from 'expo-sqlite/kv-store';

const KEY = 'lastCrash';

type Handler = (error: unknown, isFatal?: boolean) => void;
interface ErrorUtilsLike {
  getGlobalHandler(): Handler;
  setGlobalHandler(h: Handler): void;
}

export function installCrashRecorder(): void {
  const eu = (globalThis as unknown as { ErrorUtils?: ErrorUtilsLike }).ErrorUtils;
  if (!eu) return;
  const previous = eu.getGlobalHandler();
  eu.setGlobalHandler((error, isFatal) => {
    try {
      const e = error as { message?: string; stack?: string };
      const text = `${new Date().toISOString()}${isFatal ? ' (fatale)' : ''}\n${e?.message ?? String(error)}\n${(e?.stack ?? '').split('\n').slice(0, 12).join('\n')}`;
      Storage.setItemSync(KEY, text);
    } catch {
      // on n'empêche jamais le gestionnaire normal
    }
    previous(error, isFatal);
  });
}

/** Renvoie puis efface la dernière erreur enregistrée. */
export function takeLastCrash(): string | null {
  try {
    const v = Storage.getItemSync(KEY);
    if (v) Storage.removeItemSync(KEY);
    return v;
  } catch {
    return null;
  }
}
