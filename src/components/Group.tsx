import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { I18nManager, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { useSettings } from '../state/settings';
import { fonts } from '../theme/fonts';
import { ui } from '../theme/sky';

/** Carte blanche translucide posée sur le ciel, avec un titre. */
export function Group({ title, children }: { title?: string; children: ReactNode }) {
  const k = useSettings().settings.textScale;
  return (
    <View style={styles.group}>
      {title ? <Text style={[styles.title, fonts.semibold, { fontSize: 13 * k }]}>{title}</Text> : null}
      {children}
    </View>
  );
}

interface RowProps {
  label: string;
  value?: string;
  onPress?: () => void;
  toggle?: { value: boolean; onChange: (v: boolean) => void };
  selected?: boolean;
  note?: string;
}

/** Ligne de réglage : valeur + chevron, interrupteur, ou coche de sélection. */
export function Row({ label, value, onPress, toggle, selected, note }: RowProps) {
  const k = useSettings().settings.textScale;
  const content = (
    <View style={styles.row}>
      <View style={styles.labels}>
        <Text style={[styles.label, fonts.regular, { fontSize: 15 * k }]}>{label}</Text>
        {note ? <Text style={[styles.note, fonts.regular, { fontSize: 12 * k }]}>{note}</Text> : null}
      </View>
      {toggle ? (
        <Switch value={toggle.value} onValueChange={toggle.onChange} trackColor={{ true: ui.card.switchOn, false: '#C3CBD6' }} />
      ) : selected !== undefined ? (
        selected ? <Ionicons name="checkmark" size={20} color={ui.card.switchOn} /> : null
      ) : (
        <View style={styles.valueWrap}>
          {value ? <Text style={[styles.value, fonts.regular, { fontSize: 14 * k }]} numberOfLines={1}>{value}</Text> : null}
          {onPress ? <Ionicons name={I18nManager.isRTL ? 'chevron-back' : 'chevron-forward'} size={16} color={ui.card.muted} /> : null}
        </View>
      )}
    </View>
  );
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
      {content}
    </Pressable>
  ) : (
    content
  );
}

const styles = StyleSheet.create({
  group: { backgroundColor: ui.card.background, borderRadius: 24, paddingVertical: 6, marginBottom: 12 },
  title: { color: ui.card.title, fontSize: 13, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 2 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 11, gap: 12 },
  labels: { flex: 1 },
  label: { color: ui.card.text, fontSize: 15 },
  note: { color: ui.card.muted, fontSize: 12, marginTop: 2 },
  valueWrap: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1, maxWidth: '58%' },
  value: { color: ui.card.muted, fontSize: 14, flexShrink: 1 },
  pressed: { opacity: 0.6 },
});
