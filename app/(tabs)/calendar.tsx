import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { I18nManager, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { SkyBackground } from '../../src/components/SkyBackground';
import { localDay, usePrayerDay } from '../../src/hooks/usePrayerDay';
import { monthGrid, shiftMonth, type CalendarDay } from '../../src/services/calendar';
import { formatHijri, MONTHS } from '../../src/services/hijri';
import { prayerTimesFor, type PrayerKey } from '../../src/services/prayerTimes';
import { useSettings } from '../../src/state/settings';
import { fonts } from '../../src/theme/fonts';
import { ui } from '../../src/theme/sky';

const FARD: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export default function CalendarScreen() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language as 'ar' | 'fr' | 'en') ?? 'fr';
  const { sky, now } = usePrayerDay();
  const { settings, enginePlace, method, place } = useSettings();

  const today = localDay(place.tz, now);
  const [ty, tm] = today.split('-').map(Number);
  const [view, setView] = useState({ year: ty, month: tm });
  const [selected, setSelected] = useState(today);

  const weeks = useMemo(() => monthGrid(view.year, view.month, place.tz, settings.hijriOffset), [view, place.tz, settings.hijriOffset]);
  const days = weeks.flat().filter(Boolean) as CalendarDay[];
  const sel = days.find((d) => d.date === selected);
  const times = useMemo(
    () => prayerTimesFor(enginePlace, selected, { method, asrFactor: settings.asrFactor, highLatRule: settings.highLatRule }),
    [enginePlace, selected, method, settings.asrFactor, settings.highLatRule],
  );

  // Titre : mois grégorien + mois hégiriens couverts
  const title = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(view.year, view.month - 1, 15)));
  const h1 = days[0].hijri;
  const h2 = days[days.length - 1].hijri;
  const hijriTitle =
    h1.month === h2.month
      ? `${MONTHS[lang][h1.month - 1]} ${h1.year}`
      : `${MONTHS[lang][h1.month - 1]}${h1.year !== h2.year ? ` ${h1.year}` : ''} – ${MONTHS[lang][h2.month - 1]} ${h2.year}`;
  // Lundi 5 janvier 2026 sert de référence pour les initiales des jours.
  const weekdays = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(lang, { weekday: 'narrow', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, 0, 5 + i))));
  const go = (delta: number) => setView(shiftMonth(view.year, view.month, delta));
  const selLabel = sel ? new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${sel.date}T12:00:00Z`)) : '';
  const back = I18nManager.isRTL ? 'chevron-forward' : 'chevron-back';
  const fwd = I18nManager.isRTL ? 'chevron-back' : 'chevron-forward';

  return (
    <SkyBackground sky={sky}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.titles}>
            <Text style={[styles.title, fonts.semibold]}>{title}</Text>
            <Text style={[styles.sub, fonts.regular]}>{hijriTitle}</Text>
          </View>
          <Pressable onPress={() => go(-1)} hitSlop={10} accessibilityRole="button" accessibilityLabel={t('calendar.prev')}>
            <Ionicons name={back} size={26} color={ui.onSky} />
          </Pressable>
          <Pressable onPress={() => go(1)} hitSlop={10} accessibilityRole="button" accessibilityLabel={t('calendar.next')}>
            <Ionicons name={fwd} size={26} color={ui.onSky} />
          </Pressable>
        </View>

        <View style={styles.card}>
          <View style={styles.week}>
            {weekdays.map((w, i) => (
              <Text key={i} style={[styles.weekday, fonts.semibold]}>{w}</Text>
            ))}
          </View>
          {weeks.map((week, wi) => (
            <View key={wi} style={styles.week}>
              {week.map((d, di) =>
                d ? (
                  <Pressable
                    key={d.date}
                    onPress={() => setSelected(d.date)}
                    accessibilityRole="button"
                    accessibilityLabel={`${d.day} · ${formatHijri(d.hijri, lang)}`}
                    style={[styles.cell, d.date === selected && styles.selected, d.date === today && d.date !== selected && styles.today]}
                  >
                    <Text style={[styles.day, fonts.semibold, d.date === selected && styles.selectedText]}>{d.day}</Text>
                    <Text style={[styles.hday, fonts.regular, d.date === selected && styles.selectedText]}>{d.hijri.day}</Text>
                    {d.event ? <View style={styles.dot} /> : null}
                  </Pressable>
                ) : (
                  <View key={`e${di}`} style={styles.cell} />
                ),
              )}
            </View>
          ))}
        </View>

        {sel && (
          <View style={styles.card}>
            <Text style={[styles.selTitle, fonts.semibold]}>{selLabel}</Text>
            <Text style={[styles.selSub, fonts.regular]}>{formatHijri(sel.hijri, lang)}</Text>
            {sel.event && (
              <View style={styles.event}>
                <Text style={[styles.eventName, fonts.semibold]}>{t(`calendar.events.${sel.event}`)}</Text>
                <Text style={[styles.eventNote, fonts.regular]}>{t('calendar.estimated')}</Text>
              </View>
            )}
            <View style={styles.times}>
              {FARD.map((k) => {
                const x = times.find((p) => p.key === k);
                return (
                  <View key={k} style={styles.time}>
                    <Text style={[styles.timeName, fonts.regular]}>{t(`prayers.${k}`)}</Text>
                    <Text style={[styles.timeValue, fonts.semibold]}>{x?.local ?? '—'}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}
        {(view.year !== ty || view.month !== tm || selected !== today) && (
          <Pressable onPress={() => { setView({ year: ty, month: tm }); setSelected(today); }} style={styles.todayBtn} accessibilityRole="button">
            <Text style={[styles.todayText, fonts.semibold]}>{t('calendar.today')}</Text>
          </Pressable>
        )}
      </ScrollView>
    </SkyBackground>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 12, paddingBottom: 24 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 12, marginBottom: 14 },
  titles: { flex: 1 },
  title: { color: ui.onSky, fontSize: 28, letterSpacing: -0.4, textTransform: 'capitalize' },
  sub: { color: ui.onSky, fontSize: 13, opacity: 0.92, marginTop: 2 },
  card: { backgroundColor: ui.card.background, borderRadius: 24, padding: 12, marginBottom: 12 },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center', color: ui.card.muted, fontSize: 12, paddingVertical: 6, textTransform: 'uppercase' },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 14, minHeight: 50 },
  selected: { backgroundColor: ui.card.title },
  today: { borderWidth: 1.5, borderColor: ui.card.title },
  day: { color: ui.card.text, fontSize: 16, fontVariant: ['tabular-nums'] },
  hday: { color: ui.card.muted, fontSize: 11, fontVariant: ['tabular-nums'] },
  selectedText: { color: '#FFFFFF' },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#E59A3A', marginTop: 2 },
  selTitle: { color: ui.card.text, fontSize: 17, paddingHorizontal: 6, textTransform: 'capitalize' },
  selSub: { color: ui.card.muted, fontSize: 13, paddingHorizontal: 6, marginTop: 2 },
  event: { backgroundColor: '#FFF1DC', borderRadius: 14, padding: 10, marginTop: 10 },
  eventName: { color: '#7A4A0C', fontSize: 15 },
  eventNote: { color: '#7A4A0C', fontSize: 12, marginTop: 2 },
  times: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  time: { alignItems: 'center', flex: 1 },
  timeName: { color: ui.card.muted, fontSize: 12 },
  timeValue: { color: ui.card.text, fontSize: 15, fontVariant: ['tabular-nums'] },
  todayBtn: { alignSelf: 'center', backgroundColor: ui.card.background, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 8 },
  todayText: { color: ui.card.title, fontSize: 14 },
});
