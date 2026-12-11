import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { fonts } from '../theme/fonts';

import type { PrayerTime } from '../services/prayerTimes';
import { ui } from '../theme/sky';

interface Props {
  times: PrayerTime[];
  now: Date;
  labels: Record<string, string>;
  width: number;
  height?: number;
  /** Taille du texte (réglage de l'app). */
  scale?: number;
  /** Prière mise en évidence (la prochaine). */
  highlight?: PrayerTime['key'];
}

type Pt = { x: number; y: number };
const BOX_WIDTH = 92;

/**
 * Course du soleil sur la journée.
 * Au-dessus de l'horizon : du lever (Chourouk) au coucher (Maghreb), avec Dohr et Asr.
 * Sous l'horizon : Fajr avant le lever (à gauche) et Icha après le coucher (à droite).
 */
export function SunPath({ times, now, labels, width, height = 128, scale = 1, highlight }: Props) {
  const t = (k: PrayerTime['key']) => times.find((x) => x.key === k)?.at?.getTime();
  const fajr = t('fajr');
  const rise = t('sunrise');
  const set = t('maghrib');
  const isha = t('isha');
  if (rise === undefined || set === undefined) return null;

  const edge = 16; // Fajr et Icha, aux extrémités
  const inner = 58; // lever et coucher, sur l'horizon
  const top = 26; // place pour l'étiquette de Dohr
  const horizon = height - 34; // place sous l'horizon pour Fajr et Icha
  const below = horizon + 16;

  const fajrPt: Pt = { x: edge, y: below };
  const risePt: Pt = { x: inner, y: horizon };
  const setPt: Pt = { x: width - inner, y: horizon };
  const ishaPt: Pt = { x: width - edge, y: below };
  const lerp = (a: Pt, b: Pt, f: number): Pt => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
  const clamp = (f: number) => Math.min(1, Math.max(0, f));

  const day = (ms: number): Pt => {
    const f = (ms - rise) / (set - rise);
    return { x: risePt.x + f * (setPt.x - risePt.x), y: horizon - Math.sin(Math.PI * f) * (horizon - top) };
  };
  const point = (ms: number): Pt => {
    if (ms >= rise && ms <= set) return day(ms);
    if (ms < rise) return fajr !== undefined && ms >= fajr ? lerp(fajrPt, risePt, clamp((ms - fajr) / (rise - fajr))) : fajrPt;
    return isha !== undefined && ms <= isha ? lerp(setPt, ishaPt, clamp((ms - set) / (isha - set))) : ishaPt;
  };

  let arc = '';
  for (let ms = rise; ms <= set; ms += 8 * 60_000) {
    const p = day(ms);
    arc += `${arc ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)} `;
  }
  arc += `L${setPt.x} ${setPt.y}`;
  const night = `M${fajrPt.x} ${fajrPt.y} L${risePt.x} ${risePt.y} M${setPt.x} ${setPt.y} L${ishaPt.x} ${ishaPt.y}`;

  const nowMs = now.getTime();
  const sun = point(nowMs);
  const up = nowMs >= rise && nowMs <= set;

  // Position et alignement de chaque étiquette
  const marks: { key: PrayerTime['key']; p: Pt; ly: number; anchor: 'start' | 'middle' | 'end' }[] = [];
  const add = (key: PrayerTime['key'], p: Pt, ly: number, anchor: 'start' | 'middle' | 'end' = 'middle') => {
    if (t(key) !== undefined) marks.push({ key, p, ly, anchor });
  };
  add('fajr', fajrPt, below + 16, 'start');
  add('sunrise', risePt, horizon - 12);
  add('dhuhr', day(t('dhuhr') ?? 0), day(t('dhuhr') ?? 0).y - 10);
  add('asr', day(t('asr') ?? 0), day(t('asr') ?? 0).y - 10);
  add('maghrib', setPt, horizon - 12);
  add('isha', ishaPt, below + 16, 'end');

  // Les noms sont des <Text> React Native posés sur le dessin (et non du texte SVG) :
  // l'arabe y est correctement lié et orienté, comme partout ailleurs dans l'app.
  const BOX = BOX_WIDTH;
  return (
    // direction ltr : le dessin n'est pas inversé en arabe, les positions des noms ne doivent pas l'être non plus
    <View style={{ width, height, direction: 'ltr' }}>
      <Svg width={width} height={height}>
        <Line x1={0} y1={horizon} x2={width} y2={horizon} stroke="rgba(255,255,255,0.45)" />
        <Path d={arc} fill="none" stroke="rgba(255,255,255,0.67)" strokeWidth={1.5} strokeDasharray="3 4" />
        <Path d={night} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={1.5} strokeDasharray="2 4" />
        {marks.map(({ key, p }) => {
          const passed = (t(key) ?? 0) <= nowMs;
          const secondary = key === 'sunrise';
          const hot = key === highlight;
          return [
            hot ? <Circle key={`${key}-h`} cx={p.x} cy={p.y} r={8} fill="none" stroke={ui.sun} strokeWidth={2} /> : null,
            <Circle key={`${key}-c`} cx={p.x} cy={p.y} r={secondary ? 2.5 : 3.5} fill={passed ? ui.onSky : 'none'} stroke={ui.onSky} strokeWidth={1.5} />,
          ];
        })}
        {up && <Circle cx={sun.x} cy={sun.y} r={17} fill={ui.sun} fillOpacity={0.25} />}
        <Circle cx={sun.x} cy={sun.y} r={up ? 8.5 : 6} fill={ui.sun} fillOpacity={up ? 1 : 0.6} />
      </Svg>
      {marks.map(({ key, p, ly, anchor }) => {
        const secondary = key === 'sunrise';
        const hot = key === highlight;
        const size = (secondary ? 10 : hot ? 12.5 : 11) * scale;
        const below = ly > p.y;
        const y = hot ? (below ? ly + 4 : ly - 4) : ly;
        // Boîte centrée sur le point, gardée dans la largeur du dessin ; ly est la ligne de base du texte.
        const center = anchor === 'start' ? p.x + BOX / 2 - 8 : anchor === 'end' ? p.x - BOX / 2 + 8 : p.x;
        const left = Math.min(Math.max(center - BOX / 2, 0), width - BOX);
        return (
          <Text
            key={`${key}-t`}
            numberOfLines={1}
            style={[
              styles.label,
              hot ? fonts.semibold : fonts.regular,
              { left, top: y - size * 1.05, fontSize: size, lineHeight: size * 1.3, color: hot ? ui.sun : ui.onSky, opacity: secondary ? 0.75 : 1 },
              anchor === 'start' ? { textAlign: 'left' } : anchor === 'end' ? { textAlign: 'right' } : null,
            ]}
          >
            {labels[key]}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { position: 'absolute', width: BOX_WIDTH, textAlign: 'center' },
});
