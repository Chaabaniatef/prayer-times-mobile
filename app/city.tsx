import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Group, Row } from '../src/components/Group';
import { SkyBackground } from '../src/components/SkyBackground';
import { usePrayerDay } from '../src/hooks/usePrayerDay';
import { CITIES, cityName, searchCities, type City } from '../src/services/cities';
import { locate } from '../src/services/location';
import { useSettings } from '../src/state/settings';
import { fonts } from '../src/theme/fonts';
import { ui } from '../src/theme/sky';

export default function CityScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { sky } = usePrayerDay();
  const { update, place } = useSettings();
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const results = useMemo(() => {
    if (query.trim()) return searchCities(query, 30, place.country);
    // Sans recherche : les plus grandes villes du pays actuel.
    return CITIES.filter((c) => c.country === place.country).slice(0, 30);
  }, [query, place.country]);

  const country = (cc: string) => {
    try {
      return new Intl.DisplayNames([i18n.language], { type: 'region' }).of(cc) ?? cc;
    } catch {
      return cc; // Intl.DisplayNames absent
    }
  };

  const choose = (c: City) => {
    update({
      locationMode: 'city',
      method: null, // méthode proposée pour le pays de la nouvelle ville
      place: { cityId: c.id, name: c.name, nameAr: c.nameAr || undefined, country: c.country, lat: c.lat, lng: c.lng, elevation: c.elevation, tz: c.tz },
    });
    router.back();
  };

  const useGps = async () => {
    setBusy(true);
    setError(null);
    const r = await locate();
    setBusy(false);
    if (!r.ok) return setError(t(r.reason === 'denied' ? 'city.denied' : 'city.unavailable'));
    update({ locationMode: 'gps', method: null, place: r.place });
    router.back();
  };

  return (
    <SkyBackground sky={sky} style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t('common.back')} hitSlop={12}>
          <Ionicons name="close" size={26} color={ui.onSky} />
        </Pressable>
        <Text style={[styles.title, fonts.semibold]}>{t('city.title')}</Text>
      </View>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder={t('city.search')}
        placeholderTextColor={ui.card.muted}
        style={[styles.search, fonts.regular]}
        autoFocus
        autoCorrect={false}
        clearButtonMode="while-editing"
      />

      <Group>
        <Pressable onPress={useGps} style={styles.gps} accessibilityRole="button">
          {busy ? <ActivityIndicator color={ui.card.title} /> : <Ionicons name="navigate" size={18} color={ui.card.title} />}
          <Text style={[styles.gpsText, fonts.semibold]}>{busy ? t('city.locating') : t('city.useGps')}</Text>
        </Pressable>
        {error && <Text style={[styles.error, fonts.regular]}>{error}</Text>}
      </Group>

      <View style={styles.listWrap}>
        <FlatList
          data={results}
          keyExtractor={(c) => String(c.id)}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<Text style={[styles.empty, fonts.regular]}>{t('city.empty')}</Text>}
          renderItem={({ item }) => (
            <Row label={cityName(item, i18n.language)} note={country(item.country)} onPress={() => choose(item)} selected={item.id === place.cityId ? true : undefined} />
          )}
        />
      </View>
    </SkyBackground>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, marginBottom: 14 },
  title: { color: ui.onSky, fontSize: 22 },
  search: { backgroundColor: ui.card.background, borderRadius: 18, paddingHorizontal: 18, paddingVertical: 12, fontSize: 16, color: ui.card.text, marginBottom: 12 },
  gps: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingVertical: 10 },
  gpsText: { color: ui.card.title, fontSize: 15 },
  error: { color: '#8A3B12', fontSize: 12, paddingHorizontal: 18, paddingBottom: 8 },
  listWrap: { flex: 1, backgroundColor: ui.card.background, borderRadius: 24, overflow: 'hidden', marginBottom: 12 },
  empty: { color: ui.card.muted, padding: 18 },
});
