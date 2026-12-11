import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useMemo } from 'react';

import { Countdown } from '../../src/components/Countdown';
import { SkyBackground } from '../../src/components/SkyBackground';
import { SunPath } from '../../src/components/SunPath';

import { addDays, usePrayerDay } from '../../src/hooks/usePrayerDay';
import { formatHijri, hijriDate } from '../../src/services/hijri';
import { nextPrayer, prayerTimesFor, type PrayerKey, type PrayerTime } from '../../src/services/prayerTimes';
import { ramadanActive, ramadanState } from '../../src/services/ramadan';
import { useSettings } from '../../src/state/settings';
import { fonts } from '../../src/theme/fonts';
import { ui } from '../../src/theme/sky';

const FARD: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export default function TodayScreen() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language as 'ar' | 'fr' | 'en') ?? 'fr';
  const { width } = useWindowDimensions();
  const { settings, place, enginePlace, method } = useSettings();
  // L'écran se met à jour toutes les 30 s (le compte à rebours, lui, à la seconde, dans son propre composant)
  const { now, day, times, period, sky, refresh } = usePrayerDay(30_000);
  const k = settings.textScale;

  // Horaires de demain : après l'Icha, la prochaine prière est le Fajr de demain (sans attendre minuit).
  const tomorrow = useMemo(
    () => prayerTimesFor(enginePlace, addDays(day, 1), { method, asrFactor: settings.asrFactor, highLatRule: settings.highLatRule }),
    [enginePlace, day, method, settings.asrFactor, settings.highLatRule],
  );
  const nextToday = nextPrayer(times, now);
  const next = nextToday ?? nextPrayer(tomorrow, now);
  const afterIsha = !nextToday && !!next;
  const shown = afterIsha ? tomorrow : times; // horaires du bandeau
  const get = (key: PrayerKey) => shown.find((x) => x.key === key) as PrayerTime;

  // Ramadan : compte à rebours vers l'iftar ou l'imsak (horaires du lendemain après le Maghreb)
  const hijriToday = hijriDate(now, place.tz, settings.hijriOffset);
  const ramadanOn = ramadanActive(settings.ramadan, hijriToday);
  const fast = ramadanOn ? ramadanState(times, tomorrow, now) : null;

  // À l'aube, ce qui compte est la fin du Fajr (lever du soleil).
  const sunrise = times.find((x) => x.key === 'sunrise');
  const target = fast ? { at: fast.at, local: fast.local } : period === 'fajr' && sunrise ? sunrise : next;
  const left = target?.at ?? null;
  // En-tête du bloc principal : quoi, et à quelle heure
  const eyebrow = fast
    ? t('ramadan.badge', { day: hijriToday.month === 9 ? hijriToday.day : '' }).trim()
    : period === 'fajr' ? t('today.fajrEndsShort') : afterIsha ? `${t('today.next')} · ${t('today.tomorrow')}` : t('today.next');
  const targetName = fast
    ? t(fast.target === 'iftar' ? 'ramadan.iftar' : 'ramadan.imsak')
    : period === 'fajr' ? t('prayers.sunrise') : next ? t(`prayers.${next.key}`) : '';

  // L'heure de la prochaine prière est l'élément le plus grand de l'écran.
  const timeSize = Math.min(112 * k, Math.floor((width - 48) / 3.1));

  const sheet = sky.sheet === 'light' ? ui.sheetLight : ui.sheetDark;
  const labels = Object.fromEntries(times.map((x) => [x.key, t(`prayers.${x.key}`)]));
  const city = lang === 'ar' && place.nameAr ? place.nameAr : place.name;
  const gregorian = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long', timeZone: place.tz }).format(now);
  const hijri = formatHijri(hijriToday, lang);

  return (
    <SkyBackground sky={sky} style={styles.screen}>
      <Link href="/city" asChild>
        <Pressable accessibilityRole="button">
          <Text style={[styles.city, fonts.semibold, { fontSize: 28 * k }]}>{city}</Text>
          <Text style={[styles.date, fonts.regular, { fontSize: 13 * k }]}>
            {gregorian} · {hijri}
          </Text>
          {!settings.place && <Text style={[styles.hintChip, fonts.regular, { fontSize: 12 * k }]}>{t('today.chooseCity')}</Text>}
        </Pressable>
      </Link>

      {target && left && (
        <View style={styles.hero}>
          <View style={styles.eyebrowRow}>
            <View style={styles.dot} />
            <Text style={[styles.eyebrow, fonts.regular, { fontSize: 14 * k }, fast && { color: ui.sun }]}>{eyebrow}</Text>
          </View>
          <Text style={[styles.name, fonts.semibold, { fontSize: 34 * k, lineHeight: 40 * k }]}>{targetName}</Text>
          <Text style={[styles.time, fonts.extralight, { fontSize: timeSize, lineHeight: timeSize * 1.05 }]} numberOfLines={1}>
            {target.local}
          </Text>
          <View style={styles.pill}>
            <Countdown to={left} onDone={refresh} format={(clock) => t('today.in', { clock })} style={[styles.pillText, fonts.semibold, { fontSize: 17 * k }]} />
          </View>
          {fast ? (
            <Text style={[styles.extra, fonts.regular, { fontSize: 13 * k }]}>{t('ramadan.line', { imsak: fast.imsak, iftar: fast.iftar })}</Text>
          ) : period === 'fajr' && next ? (
            <Text style={[styles.extra, fonts.regular, { fontSize: 13 * k }]}>{t('today.nextAfter', { prayer: labels[next.key], time: next.local })}</Text>
          ) : null}
        </View>
      )}

      <View style={styles.sun}>
        {/* largeur de l'écran - marges (2 x 24) + débord (2 x 10) */}
        <SunPath times={times} now={now} labels={labels} width={width - 28} scale={k} highlight={fast?.target === 'iftar' ? 'maghrib' : afterIsha ? undefined : next?.key} />
      </View>

      <View style={[styles.sheet, { backgroundColor: sheet.background }]}>
        {FARD.map((key) => {
          const x = get(key);
          const active = key === (fast?.target === 'iftar' ? 'maghrib' : next?.key);
          const passed = x.at !== null && x.at < now;
          return (
            <View key={key} style={[styles.cell, active && [styles.cellActive, { backgroundColor: sheet.activeBg }], passed && styles.passed]}>
              {active && <View style={styles.cellDot} />}
              <Text style={[styles.cellName, active ? fonts.semibold : fonts.regular, { fontSize: 12 * k, color: active ? sheet.activeText : sheet.text }]}>{labels[key]}</Text>
              <Text style={[styles.cellTime, fonts.semibold, { fontSize: (active ? 19 : 15) * k, color: active ? sheet.activeText : sheet.text }]}>{x.local ?? '—'}</Text>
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
  hero: { marginTop: 28 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: ui.sun },
  eyebrow: { color: ui.onSky, opacity: 0.9 },
  name: { color: ui.onSky, marginTop: 6, letterSpacing: -0.5 },
  time: { color: ui.onSky, letterSpacing: -4, fontVariant: ['tabular-nums'], writingDirection: 'ltr', textAlign: 'auto', marginTop: -2 },
  pill: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.18)', borderColor: 'rgba(255,255,255,0.35)', borderWidth: 1, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 7, marginTop: 4 },
  pillText: { color: ui.onSky, fontVariant: ['tabular-nums'] },
  extra: { color: ui.onSky, fontSize: 13, opacity: 0.9, marginTop: 10 },
  sun: { marginTop: 'auto', marginHorizontal: -10, minHeight: 100 },
  sheet: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', borderRadius: 26, padding: 10, marginTop: 22, marginBottom: 12, marginHorizontal: -12 },
  cell: { alignItems: 'center', justifyContent: 'flex-end', paddingVertical: 6, paddingHorizontal: 6, borderRadius: 14 },
  // Prochaine prière : carte pleine qui dépasse du bandeau, avec un point couleur soleil
  cellActive: { paddingVertical: 10, paddingHorizontal: 10, marginVertical: -8, borderRadius: 18, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  cellDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: ui.sun, marginBottom: 4 },
  passed: { opacity: 0.55 },
  cellName: { fontSize: 12 },
  cellTime: { fontSize: 15, fontVariant: ['tabular-nums'] },
});
