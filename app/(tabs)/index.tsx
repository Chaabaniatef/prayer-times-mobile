import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { SkyBackground } from '../../src/components/SkyBackground';
import { SunPath } from '../../src/components/SunPath';
import { usePrayerDay } from '../../src/hooks/usePrayerDay';
import { formatHijri, hijriDate } from '../../src/services/hijri';
import { nextPrayer, type PrayerKey, type PrayerTime } from '../../src/services/prayerTimes';
import { useSettings } from '../../src/state/settings';
import { fonts } from '../../src/theme/fonts';
import { countdown, ui } from '../../src/theme/sky';

const FARD: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export default function TodayScreen() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language as 'ar' | 'fr' | 'en') ?? 'fr';
  const { width } = useWindowDimensions();
  const { settings, place } = useSettings();
  const { now, times, period, sky } = usePrayerDay(1000); // compteur à la seconde

  const get = (k: PrayerKey) => times.find((x) => x.key === k) as PrayerTime;
  const next = nextPrayer(times, now);
  // À l'aube, ce qui compte est la fin du Fajr (lever du soleil).
  const target = period === 'fajr' ? get('sunrise') : next;
  const left = target?.at ? countdown(now, target.at) : null;

  // Compteur h:mm:ss (ou mm:ss sous l'heure), taille adaptée à la largeur de l'écran
  const two = (n: number) => String(n).padStart(2, '0');
  const clock = left ? (left.hours > 0 ? `${left.hours}:${two(left.minutes)}:${two(left.seconds)}` : `${two(left.minutes)}:${two(left.seconds)}`) : '';
  const clockSize = Math.min(104, Math.floor((width - 48) / (clock.length * 0.6)));

  const sheet = sky.sheet === 'light' ? ui.sheetLight : ui.sheetDark;
  const labels = Object.fromEntries(times.map((x) => [x.key, t(`prayers.${x.key}`)]));
  const city = lang === 'ar' && place.nameAr ? place.nameAr : place.name;
  const gregorian = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long', timeZone: place.tz }).format(now);
  const hijri = formatHijri(hijriDate(now, place.tz, settings.hijriOffset), lang);

  return (
    <SkyBackground sky={sky} style={styles.screen}>
      <Link href="/city" asChild>
        <Pressable accessibilityRole="button">
          <Text style={[styles.city, fonts.semibold]}>{city}</Text>
          <Text style={[styles.date, fonts.regular]}>
            {gregorian} · {hijri}
          </Text>
          {!settings.place && <Text style={[styles.hintChip, fonts.regular]}>{t('today.chooseCity')}</Text>}
        </Pressable>
      </Link>

      {target && left && (
        <View style={styles.hero}>
          <Text style={[styles.pre, fonts.light]}>
            {period === 'fajr' ? t('today.fajrEnds') : t('today.nextIn', { prayer: labels[target.key] })}
          </Text>
          <Text style={[styles.countdown, fonts.extralight, { fontSize: clockSize, lineHeight: clockSize * 1.06 }]} numberOfLines={1}>
            {clock}
          </Text>
          <Text style={[styles.at, fonts.regular]}>
            {period === 'fajr' ? t('today.sunriseAt', { time: target.local }) : t('today.at', { time: target.local })}
          </Text>
          {period === 'fajr' && next && (
            <Text style={[styles.extra, fonts.regular]}>{t('today.nextAfter', { prayer: labels[next.key], time: next.local })}</Text>
          )}
        </View>
      )}

      <View style={styles.sun}>
        {/* largeur de l'écran - marges (2 x 24) + débord (2 x 10) */}
        <SunPath times={times} now={now} labels={labels} width={width - 28} />
      </View>

      <View style={[styles.sheet, { backgroundColor: sheet.background }]}>
        {FARD.map((k) => {
          const x = get(k);
          const active = k === next?.key;
          const passed = x.at !== null && x.at < now;
          return (
            <View key={k} style={[styles.cell, active && { backgroundColor: sheet.activeBg }, passed && styles.passed]}>
              <Text style={[styles.cellName, fonts.regular, { color: active ? sheet.activeText : sheet.text }]}>{labels[k]}</Text>
              <Text style={[styles.cellTime, fonts.semibold, { color: active ? sheet.activeText : sheet.text }]}>{x.local ?? '—'}</Text>
            </View>
          );
        })}
      </View>
    </SkyBackground>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 24 },
  city: { color: ui.onSky, fontSize: 28, letterSpacing: -0.4 },
  date: { color: ui.onSky, fontSize: 13, opacity: 0.92, marginTop: 2 },
  hintChip: { color: ui.onSky, fontSize: 12, marginTop: 8, opacity: 0.9, textDecorationLine: 'underline' },
  hero: { marginTop: 30 },
  pre: { color: ui.onSky, fontSize: 19 },
  countdown: { color: ui.onSky, letterSpacing: -3, fontVariant: ['tabular-nums'], writingDirection: 'ltr', textAlign: 'auto' },
  at: { color: ui.onSky, fontSize: 17, opacity: 0.95 },
  extra: { color: ui.onSky, fontSize: 13, opacity: 0.9, marginTop: 10 },
  sun: { marginTop: 'auto', marginHorizontal: -10, minHeight: 100 },
  sheet: { flexDirection: 'row', justifyContent: 'space-between', borderRadius: 26, padding: 10, marginTop: 14, marginBottom: 12, marginHorizontal: -12 },
  cell: { alignItems: 'center', paddingVertical: 6, paddingHorizontal: 6, borderRadius: 14 },
  passed: { opacity: 0.55 },
  cellName: { fontSize: 12 },
  cellTime: { fontSize: 15, fontVariant: ['tabular-nums'] },
});
