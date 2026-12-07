import { CITIES, cityById, defaultMethodFor, nearestCity, normalize, searchCities } from '../src/services/cities';

describe('base de villes', () => {
  test('contient la Tunisie et la France avec leur fuseau', () => {
    const tunis = cityById(2464470)!;
    expect(tunis.name).toBe('Tunis');
    expect(tunis.nameAr).toBe('تونس');
    expect(tunis.tz).toBe('Africa/Tunis');
    expect(CITIES.find((c) => c.name === 'Paris' && c.country === 'FR')?.tz).toBe('Europe/Paris');
  });

  test('chefs-lieux avec altitude pour la méthode Tunisie', () => {
    expect(CITIES.find((c) => c.name === 'Le Kef')?.elevation).toBe(750);
    expect(CITIES.find((c) => c.name === 'Kasserine')?.elevation).toBe(674);
  });
});

describe('recherche', () => {
  test('sans accents', () => {
    expect(searchCities('gabes')[0].name).toBe('Gabès');
    expect(searchCities('beja', 5, 'TN')[0].name).toBe('Béja');
  });
  test('en arabe, alif et ta marbuta tolérés', () => {
    expect(searchCities('صفاقس')[0].name).toBe('Sfax');
    expect(searchCities('اريانه')[0].name).toBe('Ariana');
  });
  test('début de mot (Djerba)', () => {
    expect(searchCities('djerba').map((c) => c.name)).toContain('Houmt Souk (Djerba)');
  });
  test('le pays préféré passe devant à score égal', () => {
    expect(searchCities('tun', 5, 'TN')[0].name).toBe('Tunis');
  });
  test('normalisation', () => {
    expect(normalize('  Ḥammam-Lif ')).toBe('hammam lif');
  });
});

test('ville la plus proche', () => {
  const { city, km } = nearestCity(36.86, 10.33); // Carthage / La Marsa
  expect(['Carthage', 'La Marsa', 'Sidi Bou Saïd', 'La Goulette']).toContain(city.name);
  expect(km).toBeLessThan(5);
});

test('méthode proposée par pays', () => {
  expect(defaultMethodFor('TN')).toBe('TUNISIA');
  expect(defaultMethodFor('FR')).toBe('MWL');
  expect(defaultMethodFor('MA')).toBe('MOROCCO');
});
