/**
 * Widget Android « Prochaine prière », compact, sur le ciel du moment.
 *
 *   ┌──────────────────┬─────────────────────┐
 *   │ Tunis            │ Fajr         05:49  │
 *   │ Prochaine prière │ Dohr         12:20  │
 *   │ Asr              │▐Asr          14:45 ▌│  ← prochaine : bande blanche
 *   │ 14:45            │ Maghreb      17:06  │
 *   │ ven. 11 déc.     │ Icha         18:37  │
 *   └──────────────────┴─────────────────────┘
 *
 * Deux colonnes qui remplissent toute la hauteur (pas d'espace vide), inversées en arabe.
 * Rendu natif par react-native-android-widget : pas de row-reverse, on inverse l'ordre des éléments.
 */
import type { ReactElement } from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';

import type { WidgetData } from './data';

const WHITE = '#FFFFFF';
const DIM = 'rgba(255, 255, 255, 0.78)';
const FAINT = 'rgba(255, 255, 255, 0.5)';
const INK = '#1A1747';
const LIGHT = 'ReadexPro_200ExtraLight';
const FONT = 'ReadexPro_400Regular';
const BOLD = 'ReadexPro_600SemiBold';

const ordered = (rtl: boolean, items: ReactElement[]) => (rtl ? [...items].reverse() : items);

export function NextPrayerWidget({ data }: { data: WidgetData }) {
  const align = data.rtl ? 'flex-end' : 'flex-start';
  const left = (
    <FlexWidget
      key="next"
      style={{ flex: 5, height: 'match_parent', flexDirection: 'column', justifyContent: 'space-between', alignItems: align, paddingVertical: 2 }}
    >
      <TextWidget text={data.city} maxLines={1} truncate="END" style={{ fontSize: 13, fontFamily: BOLD, color: WHITE }} />
      <FlexWidget style={{ flexDirection: 'column', alignItems: align }}>
        <TextWidget text={data.next.title} maxLines={1} style={{ fontSize: 10, fontFamily: FONT, color: DIM }} />
        <TextWidget text={data.next.label} maxLines={1} style={{ fontSize: 18, fontFamily: BOLD, color: WHITE }} />
        <TextWidget text={data.next.local} maxLines={1} style={{ fontSize: 38, fontFamily: LIGHT, color: WHITE }} />
      </FlexWidget>
      <TextWidget text={data.date} maxLines={1} truncate="END" style={{ fontSize: 10, fontFamily: FONT, color: DIM }} />
    </FlexWidget>
  );

  const right = (
    <FlexWidget
      key="list"
      style={{
        flex: 6, height: 'match_parent', flexDirection: 'column', justifyContent: 'space-between',
        backgroundColor: 'rgba(255, 255, 255, 0.14)', borderRadius: 16, padding: 4,
      }}
    >
      {data.times.map((t) => (
        <FlexWidget
          key={t.key}
          style={{
            width: 'match_parent', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
            paddingHorizontal: 9, paddingVertical: 2, borderRadius: 10,
            backgroundColor: t.next ? WHITE : 'rgba(255, 255, 255, 0)',
          }}
        >
          {ordered(data.rtl, [
            <TextWidget key="n" text={t.label} style={{ fontSize: 12, fontFamily: t.next ? BOLD : FONT, color: t.next ? INK : t.passed ? FAINT : WHITE }} />,
            <TextWidget key="t" text={t.local} style={{ fontSize: 13, fontFamily: BOLD, color: t.next ? INK : t.passed ? FAINT : WHITE }} />,
          ])}
        </FlexWidget>
      ))}
    </FlexWidget>
  );

  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent', width: 'match_parent', borderRadius: 22, padding: 10,
        backgroundGradient: { from: data.sky.from, to: data.sky.to, orientation: 'TOP_BOTTOM' },
        flexDirection: 'row', flexGap: 10,
      }}
    >
      {ordered(data.rtl, [left, right])}
    </FlexWidget>
  );
}
