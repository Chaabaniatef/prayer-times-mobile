/**
 * Widget Android « Prochaine prière » : ciel du moment, ville, prochaine prière en grand
 * et les 5 horaires du jour. Rendu natif par react-native-android-widget (pas de composants RN ici).
 */
import { FlexWidget, TextWidget } from 'react-native-android-widget';

import type { WidgetData } from './data';

const WHITE = '#FFFFFF';
const FONT = 'ReadexPro_400Regular';
const FONT_BOLD = 'ReadexPro_600SemiBold';

export function NextPrayerWidget({ data }: { data: WidgetData }) {
  // Les widgets ne connaissent pas row-reverse : on inverse l'ordre en arabe.
  const row = data.rtl ? [...data.times].reverse() : data.times;
  const cityText = <TextWidget key="city" text={data.city} style={{ fontSize: 14, fontFamily: FONT_BOLD, color: WHITE }} />;
  const nextText = (
    <TextWidget key="next" text={`${data.next.title} ${data.next.label} · ${data.next.local}`} style={{ fontSize: 13, fontFamily: FONT, color: WHITE }} />
  );
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent', width: 'match_parent', borderRadius: 24, padding: 14,
        backgroundGradient: { from: data.sky.from, to: data.sky.to, orientation: 'TOP_BOTTOM' },
        flexDirection: 'column', justifyContent: 'space-between',
      }}
    >
      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: 'match_parent' }}>
        {data.rtl ? [nextText, cityText] : [cityText, nextText]}
      </FlexWidget>

      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', width: 'match_parent' }}>
        {row.map((t) => (
          <FlexWidget
            key={t.key}
            style={{
              flexDirection: 'column', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 6, borderRadius: 12,
              backgroundColor: t.next ? WHITE : 'rgba(255, 255, 255, 0)',
            }}
          >
            <TextWidget text={t.label} style={{ fontSize: 11, fontFamily: FONT, color: t.next ? '#1A1747' : t.passed ? 'rgba(255, 255, 255, 0.6)' : WHITE }} />
            <TextWidget text={t.local} style={{ fontSize: 15, fontFamily: FONT_BOLD, color: t.next ? '#1A1747' : t.passed ? 'rgba(255, 255, 255, 0.6)' : WHITE }} />
          </FlexWidget>
        ))}
      </FlexWidget>
    </FlexWidget>
  );
}
