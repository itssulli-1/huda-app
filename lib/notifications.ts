import Constants from "expo-constants";
import { Platform } from "react-native";
import type { ReminderProfile } from "@/types/models";

const notificationsSupported = Platform.OS !== "web" && Constants.appOwnership !== "expo";

let notificationsModulePromise: Promise<typeof import("expo-notifications")> | null = null;
let handlerInitialized = false;

const getNotificationsModule = async () => {
  if (!notificationsSupported) {
    return null;
  }

  if (!notificationsModulePromise) {
    notificationsModulePromise = import("expo-notifications");
  }

  const Notifications = await notificationsModulePromise;
  if (!handlerInitialized) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    handlerInitialized = true;
  }

  return Notifications;
};

export const requestNotificationAccess = async () => {
  if (!notificationsSupported) {
    return false;
  }
  const Notifications = await getNotificationsModule();
  if (!Notifications) {
    return false;
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted || current.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
    return true;
  }
  const next = await Notifications.requestPermissionsAsync();
  return next.granted || next.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
};

export const cancelScheduledReminder = async (notificationId?: string) => {
  if (notificationsSupported && notificationId) {
    const Notifications = await getNotificationsModule();
    if (!Notifications) {
      return;
    }
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }
};

export const scheduleReminderNotification = async (reminder: ReminderProfile) => {
  if (!notificationsSupported) {
    return undefined;
  }
  const Notifications = await getNotificationsModule();
  if (!Notifications) {
    return undefined;
  }
  const [hourText, minuteText] = reminder.time.split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);

  return Notifications.scheduleNotificationAsync({
    content: {
      title: reminder.title,
      body: reminder.note || `Reminder for ${reminder.category}`,
      sound: reminder.sound === "default" ? "default" : false,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
};
