import { distanceToKaabaKm, needleRotation, qiblaBearing } from '../src/services/qibla';

describe('qibla', () => {
  // Valeurs publiées : Tunis 112,7°, Paris 119,2°, Kuala Lumpur 292,5° (à ±1°).
  test.each([
    ['Tunis', 36.8065, 10.1815, 113],
    ['Paris', 48.8566, 2.3522, 119],
    ['Kuala Lumpur', 3.139, 101.6869, 293],
  ])('%s', (_name, lat, lng, expected) => {
    expect(Math.abs(qiblaBearing(lat, lng) - expected)).toBeLessThanOrEqual(1);
  });

  test('distance Tunis -> La Mecque', () => {
    expect(Math.round(distanceToKaabaKm(36.8065, 10.1815) / 10) * 10).toBe(3330);
  });

  test('aiguille', () => {
    expect(needleRotation(113, 90)).toBe(23);
    expect(needleRotation(10, 350)).toBe(20);
  });
});
