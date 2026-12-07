/**
 * Base de villes hors ligne (assets/data/cities.json, données GeoNames CC BY 4.0).
 * Recherche tolérante aux accents et aux variantes de l'arabe, ville la plus proche.
 */
import data from '../../assets/data/cities.json';

export interface City {
  id: number;
  name: string;
  nameAr: string;
  country: string;
  lat: number;
  lng: number;
  elevation: number;
  population: number;
  tz: string;
}

type Row = [number, string, string, string, number, number, number, number];
const TZ = data.tz as Record<string, string>;

export const CITIES: City[] = (data.cities as Row[]).map(([id, name, nameAr, country, lat, lng, elevation, population]) => ({
  id, name, nameAr, country, lat, lng, elevation, population, tz: TZ[country],
}));

const byId = new Map(CITIES.map((c) => [c.id, c]));
export const cityById = (id: number) => byId.get(id);

/** Minuscules, sans accents latins ; arabe sans voyelles, alifs et ta marbuta unifiés. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // accents latins
    .replace(/[\u064B-\u0655\u0670\u0640]/g, '') // harakat, hamza détachée par NFD, tatweel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[-'’()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const index = CITIES.map((c) => ({ c, keys: [normalize(c.name), normalize(c.nameAr)].filter(Boolean) }));

/** Villes dont le nom commence par la recherche (puis le contiennent), les plus peuplées d'abord. */
export function searchCities(query: string, limit = 20, preferCountry?: string): City[] {
  const q = normalize(query);
  if (!q) return [];
  const score = (keys: string[]) =>
    keys.some((k) => k.startsWith(q)) ? 2 : keys.some((k) => k.split(' ').some((w) => w.startsWith(q))) ? 1 : keys.some((k) => k.includes(q)) ? 0 : -1;
  return index
    .map(({ c, keys }) => ({ c, s: score(keys) }))
    .filter((x) => x.s >= 0)
    .sort((a, b) => b.s - a.s || Number(b.c.country === preferCountry) - Number(a.c.country === preferCountry) || b.c.population - a.c.population)
    .slice(0, limit)
    .map((x) => x.c);
}

const toRad = (d: number) => (d * Math.PI) / 180;
export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const h = Math.sin(toRad(bLat - aLat) / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(toRad(bLng - aLng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Ville la plus proche d'une position, et sa distance. */
export function nearestCity(lat: number, lng: number): { city: City; km: number } {
  let best = CITIES[0];
  let bestKm = Infinity;
  for (const c of CITIES) {
    const km = distanceKm(lat, lng, c.lat, c.lng);
    if (km < bestKm) { best = c; bestKm = km; }
  }
  return { city: best, km: bestKm };
}

/** Méthode de calcul proposée par pays (voir docs/SPEC.md §3.3). */
export function defaultMethodFor(country: string): string {
  const m: Record<string, string> = {
    TN: 'TUNISIA', DZ: 'ALGERIA', MA: 'MOROCCO', EG: 'EGYPT', LY: 'EGYPT',
    SA: 'UMM_AL_QURA', AE: 'DUBAI', QA: 'QATAR', TR: 'DIYANET',
  };
  return m[country] ?? 'MWL';
}

/** Nom à afficher selon la langue. */
export const cityName = (c: City, lang: string) => (lang === 'ar' && c.nameAr ? c.nameAr : c.name);
