import { useCallback, useEffect, useState } from 'react';

import { useActive } from './useActive';

/**
 * L'heure courante, mise à jour toutes les `intervalMs` (calée sur le début de la seconde / minute),
 * seulement quand l'écran est visible et l'app au premier plan. Au retour, mise à jour immédiate.
 * `refresh` force une mise à jour (ex. à l'heure exacte d'une prière).
 */
export function useNow(intervalMs = 30_000): { now: Date; refresh: () => void } {
  const active = useActive();
  const [now, setNow] = useState(() => new Date());
  const refresh = useCallback(() => setNow(new Date()), []);
  useEffect(() => {
    if (!active) return;
    setNow(new Date());
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const t = Date.now();
      timer = setTimeout(() => {
        setNow(new Date());
        tick();
      }, intervalMs - (t % intervalMs) + 20);
    };
    tick();
    return () => clearTimeout(timer);
  }, [active, intervalMs]);
  return { now, refresh };
}
