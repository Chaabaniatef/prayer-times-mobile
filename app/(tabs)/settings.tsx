import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useTranslation } from 'react-i18next';

import { Group, Row } from '../../src/components/Group';
import { SkyBackground } from '../../src/components/SkyBackground';
import { usePrayerDay } from '../../src/hooks/usePrayerDay';
import { applyLanguage, resolveLanguage } from '../../src/i18n';
import { adhanAvailable } from '../../src/services/adhan';
import { ensurePermission } from '../../src/services/notifications';
import { ongoingSupported } from '../../src/services/ongoing';
import { useSettings } from '../../src/state/settings';
import type { AlertKind, FardKey, Settings } from '../../src/storage/settings';
import { fonts } from '../../src/theme/fonts';
import { ui } from '../../src/theme/sky';

const FARD: FardKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const BEFORE: Settings['remindBeforeMin'][] = [0, 5, 10, 15, 30];
const LANGS: Settings['language'][] = ['system', 'ar', 'fr', 'en'];
const OFFSETS: Settings['hijriOffset'][] = [-2, -1, 0, 1, 2];
const RAMADAN: Settings['ramadan'][] = ['auto', 'on', 'off'];
const SUHOOR: Settings['suhoorBeforeMin'][] = [0, 30, 45, 60];
const SIZES: Settings['textScale'][] = [1, 1.15, 1.3];
const SIZE_NAMES = { 1: 'normal', 1.15: 'large', 1.3: 'xlarge' } as const;
const KINDS_ADHAN: AlertKind[] = ['default', 'adhan', 'off'];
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

  const setAlert = async (k: FardKey, next: AlertKind) => {
    if (next !== 'off' && Platform.OS !== 'web') setNotifAllowed(await ensurePermission());
    update({ alerts: { ...settings.alerts, [k]: next } });
  };
  // Avec le son d'adhan inclus : Bip -> Adhan -> Désactivé ; sinon un simple interrupteur.
  const withAdhan = adhanAvailable();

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
          {FARD.map((k) =>
            withAdhan ? (
              <Row key={k} label={t(`prayers.${k}`)} value={t(`settings.sound.${settings.alerts[k]}`)} onPress={() => setAlert(k, cycle(KINDS_ADHAN, settings.alerts[k]))} />
            ) : (
              <Row key={k} label={t(`prayers.${k}`)} toggle={{ value: settings.alerts[k] !== 'off', onChange: (on) => setAlert(k, on ? 'default' : 'off') }} />
            ),
          )}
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
          {Platform.OS === 'android' && ongoingSupported && (
            <Row label={t('settings.ongoing')} note={t('settings.ongoingNote')} toggle={{ value: settings.ongoing, onChange: (ongoing) => update({ ongoing }) }} />
          )}
          {Platform.OS === 'android' && <Text style={[styles.hint, fonts.regular]}>{t('settings.widgetHint')}</Text>}
        </Group>

        <Group title={t('settings.ramadan')}>
          <Row
            label={t('settings.ramadanMode')}
            note={settings.ramadan === 'auto' ? t('settings.ramadanNote') : undefined}
            value={t(`settings.ramadanModes.${settings.ramadan}`)}
            onPress={() => update({ ramadan: cycle(RAMADAN, settings.ramadan) })}
          />
          {settings.ramadan !== 'off' && (
            <Row
              label={t('settings.suhoor')}
              value={settings.suhoorBeforeMin ? t('settings.suhoorMin', { min: settings.suhoorBeforeMin }) : t('settings.suhoorNone')}
              onPress={() => update({ suhoorBeforeMin: cycle(SUHOOR, settings.suhoorBeforeMin) })}
            />
          )}
        </Group>

        <Group title={t('settings.display')}>
          <Row label={t('settings.language')} value={t(`settings.languages.${settings.language}`)} onPress={setLanguage} />
          {restartNeeded && <Text style={[styles.warn, fonts.regular]}>{t('settings.restart')}</Text>}
          <Row
            label={t('settings.hijri')}
            value={t('settings.hijriOffset', { n: settings.hijriOffset > 0 ? `+${settings.hijriOffset}` : settings.hijriOffset })}
            onPress={() => update({ hijriOffset: cycle(OFFSETS, settings.hijriOffset) })}
          />
          <Row
            label={t('settings.textSize')}
            value={t(`settings.textSizes.${SIZE_NAMES[settings.textScale]}`)}
            onPress={() => update({ textScale: cycle(SIZES, settings.textScale) })}
          />
          <Row label={t('settings.animatedSky')} toggle={{ value: settings.animatedSky, onChange: (animatedSky) => update({ animatedSky }) }} />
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
  hint: { color: ui.card.muted, fontSize: 12, paddingHorizontal: 18, paddingBottom: 8 },
  about: { color: ui.card.muted, fontSize: 13, lineHeight: 19, paddingHorizontal: 18, paddingVertical: 8 },
});
