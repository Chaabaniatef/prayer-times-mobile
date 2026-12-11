import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/**
 * true quand l'écran est visible ET l'app au premier plan.
 * Sert à couper minuteries et capteurs le reste du temps (batterie) :
 * les onglets restent montés en arrière-plan, sans cela ils continueraient de tourner.
 */
export function useActive(): boolean {
  const focused = useIsFocused();
  const [foreground, setForeground] = useState(AppState.currentState === 'active' || AppState.currentState == null);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setForeground(s === 'active'));
    return () => sub.remove();
  }, []);
  return focused && foreground;
}
