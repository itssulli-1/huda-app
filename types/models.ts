import type { FARZ_PRAYERS, OPTIONAL_PRAYERS, STUDY_BOOKS } from "@/constants/studyItems";

export type PrayerStatus = "performed" | "qaza" | "missed";
export type ReminderCategory = "prayer" | "study" | "work";
export type ReminderSound = "default" | "silent";
export type ExportRange = "daily" | "weekly" | "monthly" | "yearly";

export type TimeEntry = {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
};

export type DailyActivity = {
  id: string;
  title: string;
  duration?: number;
};

export type StudyItemName = (typeof STUDY_BOOKS)[number];
export type FarzPrayerName = (typeof FARZ_PRAYERS)[number];
export type OptionalPrayerName = (typeof OPTIONAL_PRAYERS)[number];

export type StudyItemProgress = {
  name: StudyItemName;
  done: boolean;
  duration: number;
};

export type QuranProgress = {
  done: boolean;
  duration: number;
};

export type PrayerData = {
  fajr: PrayerStatus;
  dhuhr: PrayerStatus;
  asr: PrayerStatus;
  maghrib: PrayerStatus;
  isha: PrayerStatus;
  optional: Record<OptionalPrayerName, boolean>;
};

export type ReminderProfile = {
  id: string;
  category: ReminderCategory;
  title: string;
  enabled: boolean;
  time: string;
  note: string;
  sound: ReminderSound;
  notificationId?: string;
};

export type DayData = {
  date: string;
  timeEntries: TimeEntry[];
  dailyActivities: DailyActivity[];
  prayers: PrayerData;
  quran: QuranProgress;
  studies: StudyItemProgress[];
  reflection: string;
};

export type SettingsData = {
  reminders: ReminderProfile[];
  notificationsEnabled: boolean;
};

export type SummaryMetrics = {
  totalTrackedMinutes: number;
  completedPrayers: number;
  qazaPrayers: number;
  missedPrayers: number;
  optionalPrayersCompleted: number;
  quranMinutes: number;
  completedStudyItems: number;
  studyMinutes: number;
  completedActivities: number;
};
