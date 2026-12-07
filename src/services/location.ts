/**
 * Position GPS (permission « pendant l'utilisation » seulement) -> ville la plus proche.
 * Aucun appel réseau : la ville vient de la base embarquée.
 */
import { getCalendars } from 'expo-localization';
import * as Location from 'expo-location';

import { nearestCity } from './cities';
import type { SavedPlace } from '../storage/settings';

export type LocateResult = { ok: true; place: SavedPlace; km: number } | { ok: false; reason: 'denied' | 'unavailable' };

export async function locate(): Promise<LocateResult> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') return { ok: false, reason: 'denied' };
  try {
    const pos =
      (await Location.getLastKnownPositionAsync({ maxAge: 30 * 60_000 })) ??
      (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }));
    const { latitude: lat, longitude: lng } = pos.coords;
    const { city, km } = nearestCity(lat, lng);
    return {
      ok: true,
      km,
      place: {
        cityId: city.id, name: city.name, nameAr: city.nameAr || undefined, country: city.country,
        // Position réelle pour le calcul ; altitude de la ville si elle est proche (< 15 km).
        lat, lng, elevation: km < 15 ? city.elevation : 0,
        // En mode GPS, le fuseau est celui du téléphone (voir docs/SPEC.md §3.2).
        tz: getCalendars()[0]?.timeZone ?? city.tz,
      },
    };
  } catch {
    return { ok: false, reason: 'unavailable' };
  }
}
