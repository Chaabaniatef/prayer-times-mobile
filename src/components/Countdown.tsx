import { useEffect, useState } from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';

import { useActive } from '../hooks/useActive';
import { countdown } from '../theme/sky';

/**
 * Compte à rebours à la seconde. Seul ce petit texte se redessine chaque seconde (pas tout l'écran),
 * et il s'arrête quand l'écran n'est pas visible. À zéro, prévient le parent (`onDone`).
 */
export function Countdown({ to, format, style, onDone }: { to: Date; format: (clock: string) => string; style?: StyleProp<TextStyle>; onDone?: () => void }) {
  const active = useActive();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      timer = setTimeout(() => {
        const n = Date.now();
        setNow(n);
        if (n >= to.getTime()) onDone?.();
        else tick();
      }, 1000 - (Date.now() % 1000) + 10);
    };
    tick();
    return () => clearTimeout(timer);
  }, [active, to, onDone]);

  const left = countdown(new Date(now), to);
  const two = (n: number) => String(n).padStart(2, '0');
  const clock = left.hours > 0 ? `${left.hours}:${two(left.minutes)}:${two(left.seconds)}` : `${two(left.minutes)}:${two(left.seconds)}`;
  return <Text style={style}>{format(clock)}</Text>;
}
