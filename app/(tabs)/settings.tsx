import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useTranslation } from 'react-i18next';

import { Group, Row } from '../../src/components/Group';
import { SkyBackground } from '../../src/components/SkyBackground';
import { usePrayerDay } from '../../src/hooks/usePrayerDay';
import { applyLanguage, resolveLanguage } from '../../src/i18n';
import { ensurePermission } from '../../src/services/notifications';
import { useSettings } from '../../src/state/settings';
import type { AlertKind, FardKey, Settings } from '../../src/storage/settings';
import { fonts } from '../../src/theme/fonts';
import { ui } from '../../src/theme/sky';

const FARD: FardKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const BEFORE: Settings['remindBeforeMin'][] = [0, 5, 10, 15, 30];
const LANGS: Settings['language'][] = ['system', 'ar', 'fr', 'en'];
const OFFSETS: Settings['hijriOffset'][] = [-2, -1, 0, 1, 2];
const cycle = <T,>(list: T[], v: T): T => list[(list.indexOf(v) + 1) % list.length];

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { sky } = usePrayerDay();
  const { settings, update, place, method } = useSettings();
  const [notifAllowed, setNotifAllowed] = useState<boolean | null>(null);
  const [restartNeeded, setRestartNeeded] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'web') Notifications.getPermissionsAsync().then((p) => setNotifAllowed(p.granted));
  }, []);

  const cityLabel = (i18n.language === 'ar' && place.nameAr ? place.nameAr : place.name) + (settings.locationMode === 'gps' ? ` · ${t('settings.gps')}` : '');
  const methodLabel = settings.method ? t(`methods.${method}`) : t('settings.methodAuto', { name: t(`methods.${method}`) });

  const setAlert = async (k: FardKey, on: boolean) => {
    const next: AlertKind = on ? 'default' : 'off';
    if (on && Platform.OS !== 'web') setNotifAllowed(await ensurePermission());
    update({ alerts: { ...settings.alerts, [k]: next } });
  };

  const setLanguage = () => {
    const language = cycle(LANGS, settings.language);
    update({ language });
    setRestartNeeded(applyLanguage(resolveLanguage(language)));
  };

  return (
    <SkyBackground sky={sky}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, fonts.semibold]}>{t('settings.title')}</Text>

        <Group title={t('settings.place')}>
          <Row label={t('settings.city')} value={cityLabel} onPress={() => router.push('/city')} />
          <Row label={t('settings.method')} value={methodLabel} onPress={() => router.push('/method')} />
          <Row
            label={t('settings.asr')}
            value={settings.asrFactor === 2 ? t('settings.asrHanafi') : t('settings.asrStandard')}
            onPress={() => update({ asrFactor: settings.asrFactor === 2 ? 1 : 2 })}
          />
        </Group>

        <Group title={t('settings.reminders')}>
          {FARD.map((k) => (
            <Row key={k} label={t(`prayers.${k}`)} toggle={{ value: settings.alerts[k] !== 'off', onChange: (on) => setAlert(k, on) }} />
          ))}
          <Row
            label={t('settings.before')}
            value={settings.remindBeforeMin ? t('settings.beforeMin', { min: settings.remindBeforeMin }) : t('settings.beforeNone')}
            onPress={() => update({ remindBeforeMin: cycle(BEFORE, settings.remindBeforeMin) })}
          />
          {Platform.OS === 'web' ? (
            <Text style={[styles.warn, fonts.regular]}>{t('settings.notifWeb')}</Text>
          ) : notifAllowed === false ? (
            <Text style={[styles.warn, fonts.regular]}>{t('settings.notifOff')}</Text>
          ) : null}
        </Group>

        <Group title={t('settings.display')}>
          <Row label={t('settings.language')} value={t(`settings.languages.${settings.language}`)} onPress={setLanguage} />
          {restartNeeded && <Text style={[styles.warn, fonts.regular]}>{t('settings.restart')}</Text>}
          <Row
            label={t('settings.hijri')}
            value={t('settings.hijriOffset', { n: settings.hijriOffset > 0 ? `+${settings.hijriOffset}` : settings.hijriOffset })}
            onPress={() => update({ hijriOffset: cycle(OFFSETS, settings.hijriOffset) })}
          />
          {/* TODO : réglage « Ciel animé » quand la transition entre deux ciels sera faite. */}
        </Group>

        <Group title={t('settings.about')}>
          <Text style={[styles.about, fonts.regular]}>{t('settings.aboutText')}</Text>
        </Group>
      </ScrollView>
    </SkyBackground>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 12, paddingBottom: 24 },
  title: { color: ui.onSky, fontSize: 28, paddingHorizontal: 12, marginBottom: 16, letterSpacing: -0.4 },
  warn: { color: '#8A3B12', fontSize: 12, paddingHorizontal: 18, paddingBottom: 8 },
  about: { color: ui.card.muted, fontSize: 13, lineHeight: 19, paddingHorizontal: 18, paddingVertical: 8 },
});
