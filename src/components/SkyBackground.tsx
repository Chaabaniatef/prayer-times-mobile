import type { ReactNode } from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Sky } from '../theme/sky';

/** Fond « ciel du moment », commun à tous les écrans. */
export function SkyBackground({ sky, children, style }: { sky: Sky; children: ReactNode; style?: ViewStyle }) {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient colors={sky.colors} locations={sky.locations} style={[styles.fill, { paddingTop: insets.top + 12 }, style]}>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
