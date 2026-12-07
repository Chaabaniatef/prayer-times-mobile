import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Group, Row } from '../src/components/Group';
import { SkyBackground } from '../src/components/SkyBackground';
import { usePrayerDay } from '../src/hooks/usePrayerDay';
import { Presets } from '../src/engine/prayerEngine';
import { defaultMethodFor } from '../src/services/cities';
import { useSettings } from '../src/state/settings';
import { fonts } from '../src/theme/fonts';
import { ui } from '../src/theme/sky';

/** Méthodes affichées en premier (public principal : Tunisie, France, Maghreb). */
const FIRST = ['TUNISIA', 'MWL', 'ISNA', 'UOIF', 'ALGERIA', 'MOROCCO', 'EGYPT', 'UMM_AL_QURA', 'DIYANET'];

export default function MethodScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { sky } = usePrayerDay();
  const { settings, update, place } = useSettings();
  const proposed = defaultMethodFor(place.country);
  const others = Object.keys(Presets).filter((k) => !FIRST.includes(k) && k !== 'HANAFI' && k !== 'UMM_AL_QURA_RAMADAN');
  let countryName = place.country;
  try {
    countryName = new Intl.DisplayNames([i18n.language], { type: 'region' }).of(place.country) ?? place.country;
  } catch {
    // Intl.DisplayNames absent : on garde le code pays
  }

  const pick = (m: string | null) => {
    update({ method: m });
    router.back();
  };

  const describe = (k: string) => {
    const p = Presets[k];
    const isha = p.ishaInterval != null ? `${p.ishaInterval} min` : `${p.ishaAngle}°`;
    return `Fajr ${p.fajrAngle}° · Icha ${isha}`;
  };

  return (
    <SkyBackground sky={sky}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t('common.back')} hitSlop={12}>
            <Ionicons name="close" size={26} color={ui.onSky} />
          </Pressable>
          <Text style={[styles.title, fonts.semibold]}>{t('method.title')}</Text>
        </View>
        <Group>
          <Row label={t('method.auto')} note={t('method.proposed', { country: countryName }) + ' : ' + t(`methods.${proposed}`)} onPress={() => pick(null)} selected={settings.method === null} />
        </Group>
        <Group>
          {[...FIRST, ...others].map((k) => (
            <Row key={k} label={t(`methods.${k}`)} note={describe(k)} onPress={() => pick(k)} selected={settings.method === k} />
          ))}
        </Group>
      </ScrollView>
    </SkyBackground>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 12, paddingBottom: 24 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, marginBottom: 14 },
  title: { color: ui.onSky, fontSize: 22 },
});
