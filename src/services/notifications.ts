/**
 * Notifications de prière : fenêtre glissante, 100 % locales (aucun serveur).
 * iOS n'accepte que 64 notifications locales en attente : on en programme au plus 60
 * et on recommence à chaque ouverture et à chaque changement de réglage.
 */
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import { adhanInfo } from './adhan';
import type { PrayerTime } from './prayerTimes';
import type { AlertKind, FardKey } from '../storage/settings';

export const IOS_PENDING_LIMIT = 64;
export const SAFETY_MARGIN = 4;
export const CHANNEL_DEFAULT = 'prayers';
// Les canaux Android ne peuvent plus changer de son une fois créés : changer l'id si le son change.
export const CHANNEL_ADHAN = 'adhan-tn-v1';
export const CHANNEL_ADHAN_FAJR = 'adhan-tn-fajr-v1';
const FARD: FardKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export interface PlannedAlert {
  /** Prière, ou 'suhoor' pour le rappel du shour en ramadan. */
  key: FardKey | 'suhoor';
  at: Date;
  kind: Exclude<AlertKind, 'off'>;
  /** true pour un rappel X minutes avant la prière. */
  early: boolean;
  local: string;
}

/** Choisit les prochaines alertes à programmer, triées, sans dépasser la limite iOS. */
export function planAlerts(
  days: PrayerTime[][],
  alerts: Record<FardKey, AlertKind>,
  remindBeforeMin: number,
  now: Date,
  limit = IOS_PENDING_LIMIT - SAFETY_MARGIN,
): PlannedAlert[] {
  const out: PlannedAlert[] = [];
  for (const t of days.flat()) {
    if (!t.at || !t.local || !FARD.includes(t.key as FardKey)) continue;
    const key = t.key as FardKey;
    const kind = alerts[key];
    if (kind === 'off') continue;
    out.push({ key, at: t.at, kind, early: false, local: t.local });
    if (remindBeforeMin > 0) out.push({ key, at: new Date(t.at.getTime() - remindBeforeMin * 60_000), kind: 'default', early: true, local: t.local });
  }
  return out.filter((a) => a.at > now).sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, limit);
}

/** Affichage des notifications quand l'app est ouverte. À appeler une fois au démarrage. */
export function configureNotifications() {
  if (Platform.OS === 'web') return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
  });
}

/** Demande la permission (Android 13+ et iOS). */
export async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_DEFAULT, {
      name: 'Prières (bip)', importance: Notifications.AndroidImportance.HIGH, sound: 'default',
    });
    const adhan = adhanInfo();
    if (adhan) {
      await Notifications.setNotificationChannelAsync(CHANNEL_ADHAN, {
        name: 'Adhan', importance: Notifications.AndroidImportance.MAX, sound: adhan.main,
        audioAttributes: { usage: Notifications.AndroidAudioUsage.ALARM },
      });
      await Notifications.setNotificationChannelAsync(CHANNEL_ADHAN_FAJR, {
        name: 'Adhan du Fajr', importance: Notifications.AndroidImportance.MAX, sound: adhan.fajr,
        audioAttributes: { usage: Notifications.AndroidAudioUsage.ALARM },
      });
    }
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** Annule nos notifications et programme les suivantes. Idempotent. */
export async function rescheduleAll(
  planned: PlannedAlert[],
  texts: (a: PlannedAlert) => { title: string; body: string },
): Promise<number> {
  if (Platform.OS === 'web') return 0;
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return 0;
  await Notifications.cancelAllScheduledNotificationsAsync();
  const adhan = adhanInfo();
  for (const a of planned) {
    const { title, body } = texts(a);
    const useAdhan = a.kind === 'adhan' && !a.early && adhan !== null;
    const fajr = a.key === 'fajr';
    await Notifications.scheduleNotificationAsync({
      content: {
        title, body,
        sound: useAdhan ? (fajr ? adhan.fajr : adhan.main) : 'default',
        data: { prayer: a.key, early: a.early },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: a.at,
        channelId: useAdhan ? (fajr ? CHANNEL_ADHAN_FAJR : CHANNEL_ADHAN) : CHANNEL_DEFAULT,
      },
    });
  }
  return planned.length;
}
