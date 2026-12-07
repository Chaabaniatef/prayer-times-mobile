import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useTranslation } from 'react-i18next';

import { addDays, localDay } from '../hooks/usePrayerDay';
import { planAlerts, rescheduleAll } from '../services/notifications';
import { prayerTimesFor } from '../services/prayerTimes';
import { useSettings } from '../state/settings';

const DAYS_AHEAD = 10;

/** Reprogramme les notifications au démarrage, au retour dans l'app et à chaque changement de réglage. */
export function NotificationSync() {
  const { t } = useTranslation();
  const { settings, ready, enginePlace, method, place } = useSettings();

  useEffect(() => {
    if (!ready) return;
    const run = () => {
      const now = new Date();
      const today = localDay(enginePlace.tz, now);
      const days = Array.from({ length: DAYS_AHEAD }, (_, i) =>
        prayerTimesFor(enginePlace, addDays(today, i), { method, asrFactor: settings.asrFactor, highLatRule: settings.highLatRule }),
      );
      const planned = planAlerts(days, settings.alerts, settings.remindBeforeMin, now);
      rescheduleAll(planned, (a) => ({
        title: a.early
          ? t('notif.earlyTitle', { prayer: t(`prayers.${a.key}`), min: settings.remindBeforeMin })
          : t('notif.title', { prayer: t(`prayers.${a.key}`) }),
        body: t('notif.body', { time: a.local, city: place.name }),
      })).catch(() => undefined);
    };
    run();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && run());
    return () => sub.remove();
  }, [ready, settings, enginePlace, method, place.name, t]);

  return null;
}
