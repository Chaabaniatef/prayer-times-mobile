/**
 * Configuration Expo calculée : complète app.json au moment du build.
 * - Ajoute le son d'adhan tunisien s'il est présent dans assets/sounds/ (non versionné, droits d'auteur).
 * - Déclare le widget Android de l'écran d'accueil.
 * - Limite les architectures processeur de l'APK (taille), via la variable ANDROID_ABIS (voir eas.json).
 */
import fs from 'node:fs';
import path from 'node:path';

import type { ConfigContext, ExpoConfig } from 'expo/config';
import { withGradleProperties, type ConfigPlugin } from 'expo/config-plugins';
import type { WithAndroidWidgetsParams } from 'react-native-android-widget';

const SOUNDS = './assets/sounds';
const EXT = ['.wav', '.mp3', '.ogg'];

/** Cherche assets/sounds/<name>.(wav|mp3|ogg). */
function findSound(name: string): string | null {
  for (const ext of EXT) {
    const rel = `${SOUNDS}/${name}${ext}`;
    if (fs.existsSync(path.join(__dirname, rel))) return rel;
  }
  return null;
}

const widgets: WithAndroidWidgetsParams = {
  fonts: [
    './node_modules/@expo-google-fonts/readex-pro/200ExtraLight/ReadexPro_200ExtraLight.ttf',
    './node_modules/@expo-google-fonts/readex-pro/400Regular/ReadexPro_400Regular.ttf',
    './node_modules/@expo-google-fonts/readex-pro/600SemiBold/ReadexPro_600SemiBold.ttf',
  ],
  widgets: [
    {
      name: 'NextPrayer',
      label: 'أوقات الصلاة',
      description: 'Prochaine prière et horaires du jour',
      minWidth: '250dp',
      minHeight: '110dp',
      targetCellWidth: 4,
      targetCellHeight: 2,
      resizeMode: 'horizontal|vertical',
      // Batterie : Android recommande au plus une mise à jour par heure. L'app le met aussi à jour
      // à chaque ouverture ; les 5 horaires du jour restent justes, seule la mise en avant peut avoir du retard.
      updatePeriodMillis: 3_600_000,
    },
  ],
};

/**
 * Un APK « universel » embarque le moteur React Native pour 4 processeurs (≈ 4 x 25 Mo).
 * Les téléphones Android depuis ~2017 sont en arm64-v8a : pour l'APK de test, on ne garde que celui-là.
 * Pour le Play Store (fichier .aab), on garde tout : Google n'envoie à chaque téléphone que sa partie.
 */
const withAbis: ConfigPlugin<string> = (config, abis) =>
  withGradleProperties(config, (c) => {
    c.modResults = c.modResults.filter((p) => !(p.type === 'property' && p.key === 'reactNativeArchitectures'));
    c.modResults.push({ type: 'property', key: 'reactNativeArchitectures', value: abis });
    return c;
  });

export default ({ config }: ConfigContext): ExpoConfig => {
  const main = findSound('adhan_tn');
  const fajr = findSound('adhan_tn_fajr');
  const sounds = [main, fajr].filter((s): s is string => s !== null);

  const plugins = (config.plugins ?? []).map((p) =>
    Array.isArray(p) && p[0] === 'expo-notifications' ? ['expo-notifications', { ...(p[1] ?? {}), sounds }] : p,
  ) as ExpoConfig['plugins'];

  const abis = process.env.ANDROID_ABIS;
  const result: ExpoConfig = {
    ...(config as ExpoConfig),
    plugins: [...(plugins ?? []), ['react-native-android-widget', widgets]],
    extra: {
      ...config.extra,
      adhan: main ? { main: path.basename(main), fajr: path.basename(fajr ?? main) } : false,
    },
  };
  return abis ? withAbis(result, abis) : result;
};
