/**
 * Android : notification permanente « Prochaine prière » avec compte à rebours natif.
 * Une notification par segment : affichée à l'heure de la prière précédente (déclencheur AlarmManager),
 * effacée automatiquement à l'heure de la prière annoncée (timeoutAfter), quand la suivante prend le relais.
 * Utilise react-native-notify-kit (successeur maintenu de Notifee). Absent dans Expo Go : on ne fait rien.
 */
import type { OngoingSegment } from './ongoingPlan';

type Kit = typeof import('react-native-notify-kit');
let kit: Kit | null | undefined;
function load(): Kit | null {
  if (kit !== undefined) return kit;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    kit = require('react-native-notify-kit') as Kit;
  } catch {
    kit = null;
  }
  return kit;
}

export const ongoingSupported = true;
const CHANNEL = 'next-prayer';
const PREFIX = 'next-prayer-';

async function clear(k: Kit) {
  const notifee = k.default;
  const ids = (await notifee.getTriggerNotificationIds()).filter((id) => id.startsWith(PREFIX));
  if (ids.length) await notifee.cancelTriggerNotifications(ids);
  const shown = (await notifee.getDisplayedNotifications()).map((n) => n.id).filter((id): id is string => !!id && id.startsWith(PREFIX));
  for (const id of shown) await notifee.cancelDisplayedNotification(id);
}

export async function scheduleOngoing(segments: OngoingSegment[], texts: (s: OngoingSegment) => { title: string; body: string }): Promise<void> {
  const k = load();
  if (!k) return;
  const notifee = k.default;
  try {
    await notifee.createChannel({ id: CHANNEL, name: 'Prochaine prière', importance: k.AndroidImportance.LOW, vibration: false, badge: false });
    await clear(k);
    const now = Date.now();
    for (const s of segments) {
      const { title, body } = texts(s);
      const notification = {
        id: `${PREFIX}${s.at.getTime()}`,
        title,
        body,
        android: {
          channelId: CHANNEL,
          smallIcon: 'notification_icon',
          color: '#1B66B3',
          ongoing: true,
          onlyAlertOnce: true,
          autoCancel: false,
          showChronometer: true,
          chronometerDirection: 'down' as const,
          timestamp: s.at.getTime(),
          timeoutAfter: Math.max(1000, s.at.getTime() - Math.max(now, s.from.getTime())),
          pressAction: { id: 'default', launchActivity: 'default' },
        },
      };
      if (s.from.getTime() <= now + 1000) {
        await notifee.displayNotification(notification);
      } else {
        await notifee.createTriggerNotification(notification, {
          type: k.TriggerType.TIMESTAMP,
          timestamp: s.from.getTime(),
          // Pas d'alarme exacte (permission spéciale) : Android peut décaler de quelques minutes.
          alarmManager: { type: k.AlarmType.SET_AND_ALLOW_WHILE_IDLE },
        });
      }
    }
  } catch {
    // On ne bloque jamais l'app pour la notification permanente.
  }
}

export async function stopOngoing(): Promise<void> {
  const k = load();
  if (!k) return;
  try {
    await clear(k);
  } catch {
    // ignoré
  }
}
