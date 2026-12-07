/** Coordonnées de la Kaaba (La Mecque). */
export const KAABA = { lat: 21.4225, lng: 39.8262 } as const;

const toRad = (d: number) => (d * Math.PI) / 180;
const toDeg = (r: number) => (r * 180) / Math.PI;

/**
 * Cap initial (orthodromie) vers la Kaaba, en degrés depuis le nord vrai, de 0 à 360.
 */
export function qiblaBearing(lat: number, lng: number): number {
  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA.lat);
  const dLng = toRad(KAABA.lng - lng);
  const y = Math.sin(dLng);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/** Distance jusqu'à la Kaaba en kilomètres (formule de haversine, rayon moyen 6371 km). */
export function distanceToKaabaKm(lat: number, lng: number): number {
  const dPhi = toRad(KAABA.lat - lat);
  const dLng = toRad(KAABA.lng - lng);
  const a =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(toRad(lat)) * Math.cos(toRad(KAABA.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

/**
 * Angle de rotation de l'aiguille de Qibla sur l'écran, à partir du cap vrai du téléphone
 * (fourni par expo-location watchHeadingAsync -> trueHeading).
 */
export function needleRotation(qibla: number, trueHeading: number): number {
  return (qibla - trueHeading + 360) % 360;
}
