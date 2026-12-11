import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useTranslation } from 'react-i18next';

import { addDays, localDay } from '../hooks/usePrayerDay';
import { hijriDate } from '../services/hijri';
import { planAlerts, rescheduleAll, IOS_PENDING_LIMIT, SAFETY_MARGIN, type PlannedAlert } from '../services/notifications';
import { scheduleOngoing, stopOngoing } from '../services/ongoing';
import { planOngoing } from '../services/ongoingPlan';
import { prayerTimesFor } from '../services/prayerTimes';
import { ramadanActive, suhoorAlerts } from '../services/ramadan';
import { useSettings } from '../state/settings';
import { updateWidget } from '../widget/update';

const DAYS_AHEAD = 10;
/** Au retour dans l'app, on ne reprogramme que si quelque chose a changé ou après 6 h (batterie). */
const MIN_RERUN_MS = 6 * 3_600_000;
let last: { sig: string; at: number } | null = null;

/**
 * Au démarrage, au retour dans l'app et à chaque changement de réglage :
 * reprogramme les rappels (et le shour en ramadan), la notification permanente et le widget.
 */
export function NotificationSync() {
  const { t } = useTranslation();
  const { settings, ready, enginePlace, method, place } = useSettings();

  useEffect(() => {
    if (!ready) return;
    const run = () => {
      const now = new Date();
      const today = localDay(enginePlace.tz, now);
      updateWidget(settings).catch(() => undefined); // léger : toujours à jour à l'ouverture
      const sig = JSON.stringify([settings, method, today]);
      if (last && last.sig === sig && now.getTime() - last.at < MIN_RERUN_MS) return;
      last = { sig, at: now.getTime() };
      const dates = Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today, i));
      const days = dates.map((d) => prayerTimesFor(enginePlace, d, { method, asrFactor: settings.asrFactor, highLatRule: settings.highLatRule }));

      // Rappels de prière + rappel du shour les jours de ramadan
      const ramadanDays = days.map((times) => {
        const noon = times.find((x) => x.key === 'dhuhr')?.at ?? now;
        return { times, ramadan: ramadanActive(settings.ramadan, hijriDate(noon, place.tz, settings.hijriOffset)) };
      });
      const suhoor: PlannedAlert[] = suhoorAlerts(ramadanDays, settings.suhoorBeforeMin, now).map((s) => ({
        key: 'suhoor', at: s.at, kind: 'default', early: true, local: s.imsak,
      }));
      const planned = [...planAlerts(days, settings.alerts, settings.remindBeforeMin, now), ...suhoor]
        .sort((a, b) => a.at.getTime() - b.at.getTime())
        .slice(0, IOS_PENDING_LIMIT - SAFETY_MARGIN);
      rescheduleAll(planned, (a) => {
        if (a.key === 'suhoor') return { title: t('ramadan.suhoorTitle'), body: t('ramadan.suhoorBody', { time: a.local, min: settings.suhoorBeforeMin }) };
        return {
          title: a.early
            ? t('notif.earlyTitle', { prayer: t(`prayers.${a.key}`), min: settings.remindBeforeMin })
            : t('notif.title', { prayer: t(`prayers.${a.key}`) }),
          body: t('notif.body', { time: a.local, city: place.name }),
        };
      }).catch(() => undefined);

      // Notification permanente (Android) : 3 jours d'avance, reprogrammés à chaque ouverture
      if (settings.ongoing) {
        scheduleOngoing(planOngoing(days.slice(0, 4), now, 16), (s) => ({
          title: t('ongoing.title', { prayer: t(`prayers.${s.key}`), time: s.local }),
          body: place.name,
        })).catch(() => undefined);
      } else {
        stopOngoing().catch(() => undefined);
      }

    };
    run();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && run());
    return () => sub.remove();
  }, [ready, settings, enginePlace, method, place.name, place.tz, t]);

  return null;
}
