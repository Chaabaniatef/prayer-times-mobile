import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import { I18nManager } from 'react-native';

import ar from './ar.json';
import en from './en.json';
import fr from './fr.json';

export const SUPPORTED = ['ar', 'fr', 'en'] as const;
export type AppLanguage = (typeof SUPPORTED)[number];

export function deviceLanguage(): AppLanguage {
  const code = getLocales()[0]?.languageCode ?? 'fr';
  return (SUPPORTED as readonly string[]).includes(code) ? (code as AppLanguage) : 'fr';
}

export function resolveLanguage(pref: 'system' | AppLanguage): AppLanguage {
  return pref === 'system' ? deviceLanguage() : pref;
}

/**
 * Applique la langue. Le sens RTL ne change qu'au redémarrage de l'app (contrainte de React Native) :
 * renvoie true si un redémarrage est nécessaire.
 */
export function applyLanguage(lang: AppLanguage): boolean {
  if (i18n.language !== lang) i18n.changeLanguage(lang);
  const rtl = lang === 'ar';
  if (I18nManager.isRTL !== rtl) {
    I18nManager.allowRTL(rtl);
    I18nManager.forceRTL(rtl);
    return true;
  }
  return false;
}

export function initI18n(lang: AppLanguage = deviceLanguage()) {
  return i18n.use(initReactI18next).init({
    resources: { ar: { translation: ar }, fr: { translation: fr }, en: { translation: en } },
    lng: lang,
    fallbackLng: 'fr',
    interpolation: { escapeValue: false },
  });
}

export default i18n;
