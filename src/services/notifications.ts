import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL_ID = 'task-reminders';
const ACCENT = '#506A55';

export const notificationsSupported = Platform.OS !== 'web';

if (notificationsSupported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function setupNotifications() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Task reminders',
    description: 'Alerts for tasks with a reminder set.',
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: ACCENT,
  });
}

function isGranted(status: Notifications.NotificationPermissionsStatus) {
  return status.granted || status.ios?.status === IosAuthorizationStatus.PROVISIONAL;
}

export async function getNotificationPermissionStatus() {
  if (!notificationsSupported) return false;
  await setupNotifications();
  return isGranted(await Notifications.getPermissionsAsync());
}

export async function ensureNotificationPermission() {
  if (!notificationsSupported) return false;
  await setupNotifications();
  const current = await Notifications.getPermissionsAsync();
  if (isGranted(current)) return true;
  if (!current.canAskAgain) return false;
  const requested = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: false, allowSound: true },
  });
  return isGranted(requested);
}

export async function scheduleTaskReminder(taskId: string, title: string, reminderAt: string) {
  if (!notificationsSupported) return null;
  const date = new Date(reminderAt);
  if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now() + 1000) return null;
  try {
    return await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Task reminder',
        body: title,
        data: { taskId, url: '/(tabs)/tasks' },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
        channelId: CHANNEL_ID,
      },
    });
  } catch {
    return null;
  }
}

export async function cancelTaskReminder(notificationId?: string) {
  if (!notificationsSupported || !notificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // The reminder may already have fired or been removed by the system.
  }
}
