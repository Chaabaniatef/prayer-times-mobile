import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Group } from '../src/components/Group';
import { SkyBackground } from '../src/components/SkyBackground';
import { usePrayerDay } from '../src/hooks/usePrayerDay';
import { applyLanguage, resolveLanguage } from '../src/i18n';
import { locate } from '../src/services/location';
import { ensurePermission } from '../src/services/notifications';
import { useSettings } from '../src/state/settings';
import type { Settings } from '../src/storage/settings';
import { fonts } from '../src/theme/fonts';
import { ui } from '../src/theme/sky';

const LANGS: Settings['language'][] = ['ar', 'fr', 'en'];

/** Premier lancement : langue, ville, rappels. */
export default function WelcomeScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { sky } = usePrayerDay();
  const { settings, update, place, method } = useSettings();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [restart, setRestart] = useState(false);
  const [notif, setNotif] = useState<'idle' | 'on' | 'denied'>('idle');

  const current = resolveLanguage(settings.language);
  const city = i18n.language === 'ar' && place.nameAr ? place.nameAr : place.name;

  const pickLanguage = (l: Settings['language']) => {
    update({ language: l });
    setRestart(applyLanguage(resolveLanguage(l)));
  };

  const useGps = async () => {
    setBusy(true);
    setError(null);
    const r = await locate();
    setBusy(false);
    if (!r.ok) return setError(t(r.reason === 'denied' ? 'city.denied' : 'city.unavailable'));
    update({ locationMode: 'gps', method: null, place: r.place });
  };

  const enable = async () => setNotif((await ensurePermission()) ? 'on' : 'denied');

  const start = () => {
    update({ onboarded: true, place }); // garde Tunis si rien n'a été choisi
    router.replace('/');
  };

  return (
    <SkyBackground sky={sky}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, fonts.semibold]}>{t('welcome.title')}</Text>
        <Text style={[styles.intro, fonts.light]}>{t('welcome.intro')}</Text>

        <Group title={t('welcome.language')}>
          <View style={styles.chips}>
            {LANGS.map((l) => (
              <Pressable key={l} onPress={() => pickLanguage(l)} style={[styles.chip, current === l && styles.chipOn]} accessibilityRole="button" accessibilityState={{ selected: current === l }}>
                <Text style={[styles.chipText, fonts.semibold, current === l && styles.chipTextOn]}>{t(`settings.languages.${l}`)}</Text>
              </Pressable>
            ))}
          </View>
          {restart && <Text style={[styles.note, fonts.regular]}>{t('settings.restart')}</Text>}
        </Group>

        <Group title={t('welcome.place')}>
          <Text style={[styles.city, fonts.semibold]}>{city}</Text>
          <View style={styles.actions}>
            <Pressable onPress={useGps} style={styles.action} accessibilityRole="button">
              {busy ? <ActivityIndicator color={ui.card.title} /> : <Ionicons name="navigate" size={16} color={ui.card.title} />}
              <Text style={[styles.actionText, fonts.semibold]}>{busy ? t('city.locating') : t('welcome.useGps')}</Text>
            </Pressable>
            <Pressable onPress={() => router.push('/city')} style={styles.action} accessibilityRole="button">
              <Ionicons name="search" size={16} color={ui.card.title} />
              <Text style={[styles.actionText, fonts.semibold]}>{t('welcome.pickCity')}</Text>
            </Pressable>
          </View>
          {error && <Text style={[styles.error, fonts.regular]}>{error}</Text>}
          <Text style={[styles.note, fonts.regular]}>{t('welcome.methodNote', { method: t(`methods.${method}`) })}</Text>
        </Group>

        {Platform.OS !== 'web' && (
          <Group title={t('welcome.reminders')}>
            <Text style={[styles.note, fonts.regular]}>{t('welcome.remindersText')}</Text>
            <Pressable onPress={enable} disabled={notif === 'on'} style={[styles.action, styles.actionWide]} accessibilityRole="button">
              <Ionicons name={notif === 'on' ? 'checkmark' : 'notifications-outline'} size={16} color={ui.card.title} />
              <Text style={[styles.actionText, fonts.semibold]}>{notif === 'on' ? t('welcome.enabled') : t('welcome.enable')}</Text>
            </Pressable>
            {notif === 'denied' && <Text style={[styles.error, fonts.regular]}>{t('welcome.denied')}</Text>}
          </Group>
        )}

        <Pressable onPress={start} style={styles.start} accessibilityRole="button">
          <Text style={[styles.startText, fonts.semibold]}>{t('welcome.start')}</Text>
        </Pressable>
      </ScrollView>
    </SkyBackground>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 12, paddingBottom: 32 },
  title: { color: ui.onSky, fontSize: 34, paddingHorizontal: 12, marginTop: 12, letterSpacing: -0.6 },
  intro: { color: ui.onSky, fontSize: 17, lineHeight: 24, paddingHorizontal: 12, marginTop: 6, marginBottom: 22 },
  chips: { flexDirection: 'row', gap: 8, paddingHorizontal: 14, paddingVertical: 10, flexWrap: 'wrap' },
  chip: { borderRadius: 18, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#E6EEF7' },
  chipOn: { backgroundColor: ui.card.title },
  chipText: { color: ui.card.title, fontSize: 14 },
  chipTextOn: { color: '#FFFFFF' },
  city: { color: ui.card.text, fontSize: 20, paddingHorizontal: 18, paddingTop: 6 },
  actions: { flexDirection: 'row', gap: 8, paddingHorizontal: 14, paddingVertical: 10, flexWrap: 'wrap' },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 9, backgroundColor: '#E6EEF7' },
  actionWide: { alignSelf: 'flex-start', marginHorizontal: 14, marginBottom: 10 },
  actionText: { color: ui.card.title, fontSize: 14 },
  note: { color: ui.card.muted, fontSize: 13, lineHeight: 19, paddingHorizontal: 18, paddingBottom: 10 },
  error: { color: '#8A3B12', fontSize: 12, paddingHorizontal: 18, paddingBottom: 8 },
  start: { backgroundColor: ui.card.title, borderRadius: 24, paddingVertical: 15, alignItems: 'center', marginTop: 8 },
  startText: { color: '#FFFFFF', fontSize: 17 },
});
