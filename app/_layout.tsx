import { Stack, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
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

/** Erreur pendant l'affichage : on montre le message au lieu de fermer l'app. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => undefined);
  }, []);
  return (
    <ScrollView contentContainerStyle={errorStyles.box}>
      <Text style={errorStyles.title}>Une erreur est survenue</Text>
      <Text style={errorStyles.text} selectable>
        {error.message}
        {'\n\n'}
        {(error.stack ?? '').split('\n').slice(0, 10).join('\n')}
      </Text>
      <Pressable onPress={retry} style={errorStyles.button} accessibilityRole="button">
        <Text style={errorStyles.buttonText}>Réessayer</Text>
      </Pressable>
    </ScrollView>
  );
}

const errorStyles = StyleSheet.create({
  box: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#111A45' },
  title: { color: '#FFFFFF', fontSize: 20, marginBottom: 12 },
  text: { color: '#FFE29A', fontSize: 12 },
  button: { marginTop: 20, backgroundColor: '#FFFFFF', borderRadius: 20, paddingVertical: 10, alignItems: 'center' },
  buttonText: { color: '#1B66B3', fontSize: 15 },
});
