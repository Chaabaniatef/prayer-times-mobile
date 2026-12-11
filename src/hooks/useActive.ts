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
  // Seul « background » coupe : sur Android l'état initial peut être « unknown », et sur iOS
  // la fenêtre d'autorisation de localisation passe l'app en « inactive » le temps de répondre.
  const [foreground, setForeground] = useState(isForeground(AppState.currentState));
  useEffect(() => {
    setForeground(isForeground(AppState.currentState)); // changement survenu avant l'abonnement
    const sub = AppState.addEventListener('change', (s) => setForeground(isForeground(s)));
    return () => sub.remove();
  }, []);
  return focused && foreground;
}

const isForeground = (s: string | null | undefined) => s !== 'background';
