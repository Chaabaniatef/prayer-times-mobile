import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import {
  ReadexPro_200ExtraLight,
  ReadexPro_300Light,
  ReadexPro_400Regular,
  ReadexPro_600SemiBold,
  useFonts,
} from '@expo-google-fonts/readex-pro';

import { NotificationSync } from '../src/components/NotificationSync';
import { applyLanguage, initI18n, resolveLanguage } from '../src/i18n';
import { configureNotifications } from '../src/services/notifications';
import { SettingsProvider, useSettings } from '../src/state/settings';

initI18n();
configureNotifications();
SplashScreen.preventAutoHideAsync();

function AppShell() {
  const { ready, settings } = useSettings();
  const [fontsLoaded] = useFonts({ ReadexPro_200ExtraLight, ReadexPro_300Light, ReadexPro_400Regular, ReadexPro_600SemiBold });

  useEffect(() => {
    if (ready) applyLanguage(resolveLanguage(settings.language));
  }, [ready, settings.language]);

  useEffect(() => {
    if (ready && fontsLoaded) SplashScreen.hideAsync();
  }, [ready, fontsLoaded]);

  if (!ready || !fontsLoaded) return null;

  return (
    <>
      <NotificationSync />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="city" options={{ presentation: 'modal' }} />
        <Stack.Screen name="method" options={{ presentation: 'modal' }} />
        <Stack.Screen name="welcome" options={{ gestureEnabled: false }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SettingsProvider>
      <AppShell />
    </SettingsProvider>
  );
}
