import { DEFAULT_SETTINGS, loadSettings, migrate, saveSettings } from '../src/storage/settings';

test('réglages anciens ou partiels complétés par les valeurs par défaut', () => {
  const s = migrate({ language: 'ar', alerts: { fajr: 'off' } });
  expect(s.language).toBe('ar');
  expect(s.alerts.fajr).toBe('off');
  expect(s.alerts.maghrib).toBe(DEFAULT_SETTINGS.alerts.maghrib);
  expect(migrate(null)).toEqual(DEFAULT_SETTINGS);
});

test('enregistrement puis relecture', async () => {
  await saveSettings({ ...DEFAULT_SETTINGS, asrFactor: 2 });
  expect((await loadSettings()).asrFactor).toBe(2);
});
