import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSettings } from '../../src/state/settings';
import { brand } from '../../src/theme/colors';
import { fonts } from '../../src/theme/fonts';

type IconName = keyof typeof Ionicons.glyphMap;
const icon = (name: IconName) => ({ color, size }: { color: unknown; size: number }) => <Ionicons name={name} color={color as string} size={size} />;

export default function TabsLayout() {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const insets = useSafeAreaInsets();
  // Premier lancement : langue, ville, rappels
  if (!settings.onboarded) return <Redirect href="/welcome" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: brand.primary,
        tabBarInactiveTintColor: '#6B7280',
        // Hauteur fixe + zone système du bas (barre de gestes Android, iPhone sans bouton)
        tabBarStyle: { height: 66 + insets.bottom, paddingTop: 4, paddingBottom: Math.max(insets.bottom, 6), borderTopWidth: 0, elevation: 8 },
        tabBarItemStyle: { paddingVertical: 0 },
        tabBarLabelStyle: { ...fonts.regular, fontSize: 11, lineHeight: 14 },
        tabBarIconStyle: { marginBottom: 0 },
        tabBarLabelPosition: 'below-icon',
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.today'), tabBarIcon: icon('sunny-outline') }} />
      <Tabs.Screen name="qibla" options={{ title: t('tabs.qibla'), tabBarIcon: icon('compass-outline') }} />
      <Tabs.Screen name="calendar" options={{ title: t('tabs.calendar'), tabBarIcon: icon('calendar-outline'), href: null /* masqué pour le moment */ }} />
      <Tabs.Screen name="settings" options={{ title: t('tabs.settings'), tabBarIcon: icon('options-outline') }} />
    </Tabs>
  );
}
