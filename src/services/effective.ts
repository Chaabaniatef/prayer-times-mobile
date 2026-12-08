/** Lieu et méthode effectifs d'après les réglages (utilisé par l'app, le widget et les notifications). */
import { cityById, defaultMethodFor } from './cities';
import type { Place } from './prayerTimes';
import type { SavedPlace, Settings } from '../storage/settings';

/** Ville utilisée tant que l'utilisateur n'a rien choisi. */
const TUNIS = cityById(2464470);
export const FALLBACK_PLACE: SavedPlace = {
  cityId: 2464470, name: 'Tunis', nameAr: 'تونس', country: 'TN',
  lat: TUNIS?.lat ?? 36.819, lng: TUNIS?.lng ?? 10.166, elevation: TUNIS?.elevation ?? 12, tz: 'Africa/Tunis',
};

export function effective(settings: Settings): { place: SavedPlace; method: string; enginePlace: Place } {
  const place = settings.place ?? FALLBACK_PLACE;
  return {
    place,
    method: settings.method ?? defaultMethodFor(place.country),
    enginePlace: { lat: place.lat, lng: place.lng, tz: place.tz, elevation: place.elevation },
  };
}
