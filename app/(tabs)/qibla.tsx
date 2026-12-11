import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import Svg, { Circle, G, Line, Text as SvgText } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { SkyBackground } from '../../src/components/SkyBackground';
import { useActive } from '../../src/hooks/useActive';
import { usePrayerDay } from '../../src/hooks/usePrayerDay';
import { distanceToKaabaKm, needleRotation, qiblaBearing } from '../../src/services/qibla';
import { useSettings } from '../../src/state/settings';
import { fonts } from '../../src/theme/fonts';
import { ui } from '../../src/theme/sky';

type Compass = { state: 'loading' } | { state: 'ok'; heading: number; accuracy: number } | { state: 'none' } | { state: 'denied' };

/**
 * Cap vrai du téléphone (expo-location), mis à jour en continu.
 * La boussole (et la localisation qu'elle utilise) ne tourne que quand l'écran Qibla est visible :
 * les onglets restent montés, sans cela le capteur consommerait la batterie en permanence.
 */
function useHeading(): Compass {
  const active = useActive();
  const [c, setC] = useState<Compass>({ state: Platform.OS === 'web' ? 'none' : 'loading' });
  useEffect(() => {
    if (Platform.OS === 'web' || !active) return;
    let sub: Location.LocationSubscription | undefined;
    let cancelled = false;
    let got = false;
    // Aucun cap reçu après 5 s : capteur absent ou bloqué, on le dit au lieu de laisser le cadran figé.
    const timer = setTimeout(() => { if (!cancelled && !got) setC((p) => (p.state === 'ok' ? p : { state: 'none' })); }, 5000);
    (async () => {
      try {
        let { status } = await Location.getForegroundPermissionsAsync();
        if (status !== 'granted') ({ status } = await Location.requestForegroundPermissionsAsync());
        if (cancelled) return;
        if (status !== 'granted') return setC({ state: 'denied' });
        const s = await Location.watchHeadingAsync((h) => {
          if (cancelled) return;
          const heading = h.trueHeading >= 0 ? h.trueHeading : h.magHeading;
          if (heading == null || Number.isNaN(heading) || heading < 0) return;
          got = true;
          setC((p) =>
            // Évite de redessiner le cadran pour des variations de moins d'un degré.
            p.state === 'ok' && Math.abs(p.heading - heading) < 1 && p.accuracy === h.accuracy ? p : { state: 'ok', heading, accuracy: h.accuracy },
          );
        });
        // Écran quitté pendant l'attente : on coupe tout de suite.
        if (cancelled) s.remove();
        else sub = s;
      } catch {
        if (!cancelled) setC({ state: 'none' });
      }
    })();
    return () => { cancelled = true; clearTimeout(timer); sub?.remove(); };
  }, [active]);
  return c;
}

const SIZE = 270;
const C = 130;
// Rotation autour du centre : chaîne SVG standard, valable sur Android, iOS et le web
// (les props rotation/origin produisent un attribut invalide sur le web).
const rot = (deg: number) => `rotate(${deg} ${C} ${C})`;

export default function QiblaScreen() {
  const { t, i18n } = useTranslation();
  const { sky } = usePrayerDay();
  const { place, settings } = useSettings();
  const k = settings.textScale;
  const compass = useHeading();

  const bearing = qiblaBearing(place.lat, place.lng);
  const km = Math.round(distanceToKaabaKm(place.lat, place.lng));
  const heading = compass.state === 'ok' ? compass.heading : 0;
  const ring = -heading; // le cadran tourne pour garder le nord au nord
  const needle = needleRotation(bearing, heading);
  const fmt = (n: number, digits = 0) => new Intl.NumberFormat(i18n.language, { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);
  const city = i18n.language === 'ar' && place.nameAr ? place.nameAr : place.name;
  // Précision Android : 3 = bonne, 2 = moyenne, sinon à calibrer (iOS : écart en degrés).
  const quality = compass.state !== 'ok' ? null : Platform.OS === 'ios' ? (compass.accuracy <= 15 ? 'good' : compass.accuracy <= 30 ? 'medium' : 'bad') : compass.accuracy >= 3 ? 'good' : compass.accuracy === 2 ? 'medium' : 'bad';
  const cardinals = i18n.language === 'ar' ? ['ش', 'ق', 'ج', 'غ'] : i18n.language === 'en' ? ['N', 'E', 'S', 'W'] : ['N', 'E', 'S', 'O'];

  return (
    <SkyBackground sky={sky} style={styles.screen}>
      <Text style={[styles.title, fonts.semibold, { fontSize: 28 * k }]}>{t('qibla.title')}</Text>
      <Text style={[styles.sub, fonts.regular, { fontSize: 13 * k }]}>{t('qibla.from', { city })}</Text>

      <View style={styles.dial}>
        <Svg width={SIZE} height={SIZE} viewBox="0 0 260 260">
          <Circle cx={C} cy={C} r={126} fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.19)" />
          <G transform={rot(ring)}>
            {Array.from({ length: 36 }, (_, i) => i * 10).map((a) => (
              <Line key={a} x1={C} y1={a % 30 === 0 ? 10 : 15} x2={C} y2={22} stroke={a % 90 === 0 ? '#FFFFFF' : 'rgba(255,255,255,0.4)'} strokeWidth={a % 90 === 0 ? 2.2 : 1.2} transform={rot(a)} />
            ))}
            {cardinals.map((l, i) => (
              <SvgText key={l + i} x={C} y={44} fontSize={13} fontFamily="ReadexPro_600SemiBold" fill={i === 0 ? ui.sun : 'rgba(255,255,255,0.7)'} textAnchor="middle" transform={rot(i * 90)}>
                {l}
              </SvgText>
            ))}
          </G>
          <G transform={rot(needle)}>
            <Line x1={C} y1={C} x2={C} y2={34} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
            <Circle cx={C} cy={30} r={9} fill={ui.sun} />
          </G>
          <Circle cx={C} cy={C} r={5} fill="#FFFFFF" />
        </Svg>
      </View>

      <Text style={[styles.deg, fonts.extralight]}>{fmt(bearing, 1)}°</Text>
      <Text style={[styles.hint, fonts.regular, { fontSize: 14 * k, lineHeight: 20 * k }]}>
        {compass.state === 'ok' ? (quality === 'bad' ? t('qibla.calibrate') : t('qibla.hint')) : compass.state === 'denied' ? t('qibla.denied') : compass.state === 'none' ? `${t('qibla.fromNorth')}. ${t('qibla.noCompass')}` : t('qibla.searching')}
      </Text>

      <View style={styles.sheet}>
        <View style={styles.cell}>
          <Text style={[styles.cellLabel, fonts.regular, { fontSize: 13 * k }]}>{t('qibla.distance')}</Text>
          <Text style={[styles.cellValue, fonts.semibold, { fontSize: 18 * k }]}>{t('qibla.km', { km: fmt(km) })}</Text>
        </View>
        {quality && (
          <View style={styles.cell}>
            <Text style={[styles.cellLabel, fonts.regular, { fontSize: 13 * k }]}>{t('qibla.compass')}</Text>
            <Text style={[styles.cellValue, fonts.semibold, { fontSize: 18 * k }]}>{t(`qibla.${quality}`)}</Text>
          </View>
        )}
      </View>
    </SkyBackground>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 24 },
  title: { color: ui.onSky, fontSize: 28, letterSpacing: -0.4 },
  sub: { color: ui.onSky, fontSize: 13, opacity: 0.92, marginTop: 2 },
  dial: { alignItems: 'center', marginTop: 28 },
  deg: { color: ui.onSky, fontSize: 56, textAlign: 'center', marginTop: 12 },
  hint: { color: ui.onSky, fontSize: 14, textAlign: 'center', opacity: 0.92, paddingHorizontal: 16, lineHeight: 20 },
  sheet: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 'auto', marginBottom: 12, marginHorizontal: -12, backgroundColor: 'rgba(255,255,255,0.11)', borderRadius: 26, paddingVertical: 14 },
  cell: { alignItems: 'center', gap: 3 },
  cellLabel: { color: ui.onSky, fontSize: 13, opacity: 0.85 },
  cellValue: { color: ui.onSky, fontSize: 18 },
});
