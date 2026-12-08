import { createElement } from 'react';

import type { Settings } from '../storage/settings';
import { widgetData } from './data';
import { NextPrayerWidget } from './NextPrayerWidget';

/** Redessine le widget tout de suite (appelé à l'ouverture de l'app et à chaque changement de réglage). */
export async function updateWidget(settings: Settings): Promise<void> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { requestWidgetUpdate } = require('react-native-android-widget') as typeof import('react-native-android-widget');
    await requestWidgetUpdate({
      widgetName: 'NextPrayer',
      renderWidget: () => createElement(NextPrayerWidget, { data: widgetData(settings, new Date()) }),
    });
  } catch {
    // Expo Go : pas de widget.
  }
}
