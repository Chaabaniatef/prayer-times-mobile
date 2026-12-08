/**
 * Android : tâche en arrière-plan qui dessine le widget (ajout, mise à jour toutes les 30 min, redimensionnement).
 * Protégé par try/catch : dans Expo Go, le module natif du widget n'existe pas.
 */
import { createElement } from 'react';

import { loadSettings } from '../storage/settings';
import { widgetData } from './data';
import { NextPrayerWidget } from './NextPrayerWidget';

export function registerWidget(): void {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { registerWidgetTaskHandler } = require('react-native-android-widget') as typeof import('react-native-android-widget');
    registerWidgetTaskHandler(async ({ widgetAction, renderWidget }) => {
      if (widgetAction === 'WIDGET_DELETED') return;
      const settings = await loadSettings();
      renderWidget(createElement(NextPrayerWidget, { data: widgetData(settings, new Date()) }));
    });
  } catch {
    // Expo Go ou module absent : pas de widget.
  }
}
