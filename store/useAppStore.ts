import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { FARZ_PRAYERS, OPTIONAL_PRAYERS, STUDY_BOOKS } from "@/constants/studyItems";
import { requestNotificationAccess, cancelScheduledReminder, scheduleReminderNotification } from "@/lib/notifications";
import { toDateKey } from "@/lib/date";
import { validateTimeEntry } from "@/lib/time";
import type {
  DailyActivity,
  DayData,
  FarzPrayerName,
  OptionalPrayerName,
  PrayerStatus,
  ReminderProfile,
  SettingsData,
  StudyItemName,
  TimeEntry,
} from "@/types/models";

type AppState = {
  selectedDate: string;
  dayMap: Record<string, DayData>;
  settings: SettingsData;
  hydrated: boolean;
  setHydrated: (value: boolean) => void;
  setSelectedDate: (date: string) => void;
  getDayData: (date: string) => DayData;
  saveTimeEntry: (date: string, entry: Omit<TimeEntry, "id">) => { ok: boolean; message?: string };
  deleteTimeEntry: (date: string, entryId: string) => void;
  addDailyActivity: (date: string, activity: Omit<DailyActivity, "id">) => void;
  deleteDailyActivity: (date: string, activityId: string) => void;
  setPrayerStatus: (date: string, prayer: FarzPrayerName, status: PrayerStatus) => void;
  toggleOptionalPrayer: (date: string, prayer: OptionalPrayerName) => void;
  setQuranProgress: (date: string, done: boolean, duration: number) => void;
  setStudyProgress: (date: string, name: StudyItemName, patch: { done?: boolean; duration?: number }) => void;
  setReflection: (date: string, reflection: string) => void;
  syncReminderPermission: () => Promise<boolean>;
  saveReminder: (reminder: Omit<ReminderProfile, "id" | "notificationId">, existingId?: string) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;
  toggleReminderEnabled: (id: string, enabled: boolean) => Promise<void>;
};

export const createDefaultDayData = (date: string): DayData => ({
  date,
  timeEntries: [],
  dailyActivities: [],
  prayers: {
    fajr: "missed",
    dhuhr: "missed",
    asr: "missed",
    maghrib: "missed",
    isha: "missed",
    optional: OPTIONAL_PRAYERS.reduce(
      (accumulator, prayer) => ({ ...accumulator, [prayer]: false }),
      {} as Record<OptionalPrayerName, boolean>,
    ),
  },
  quran: {
    done: false,
    duration: 0,
  },
  studies: STUDY_BOOKS.map((name) => ({
    name,
    done: false,
    duration: 0,
  })),
  reflection: "",
});

const withDay = (state: AppState, date: string, updater: (day: DayData) => DayData) => ({
  dayMap: {
    ...state.dayMap,
    [date]: updater(state.getDayData(date)),
  },
});

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      selectedDate: toDateKey(),
      dayMap: {},
      settings: {
        reminders: [],
        notificationsEnabled: false,
      },
      hydrated: false,
      setHydrated: (value) => set({ hydrated: value }),
      setSelectedDate: (date) => set({ selectedDate: date }),
      getDayData: (date) => get().dayMap[date] ?? createDefaultDayData(date),
      saveTimeEntry: (date, entry) => {
        const current = get().getDayData(date);
        const error = validateTimeEntry(entry, current.timeEntries);
        if (error) {
          return { ok: false, message: error };
        }

        set((state) =>
          withDay(state, date, (day) => ({
            ...day,
            timeEntries: [
              ...day.timeEntries,
              {
                ...entry,
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              },
            ],
          })),
        );
        return { ok: true };
      },
      deleteTimeEntry: (date, entryId) =>
        set((state) =>
          withDay(state, date, (day) => ({
            ...day,
            timeEntries: day.timeEntries.filter((entry) => entry.id !== entryId),
          })),
        ),
      addDailyActivity: (date, activity) =>
        set((state) =>
          withDay(state, date, (day) => ({
            ...day,
            dailyActivities: [
              ...day.dailyActivities,
              {
                ...activity,
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              },
            ],
          })),
        ),
      deleteDailyActivity: (date, activityId) =>
        set((state) =>
          withDay(state, date, (day) => ({
            ...day,
            dailyActivities: day.dailyActivities.filter((activity) => activity.id !== activityId),
          })),
        ),
      setPrayerStatus: (date, prayer, status) =>
        set((state) =>
          withDay(state, date, (day) => ({
            ...day,
            prayers: {
              ...day.prayers,
              [prayer]: status,
            },
          })),
        ),
      toggleOptionalPrayer: (date, prayer) =>
        set((state) =>
          withDay(state, date, (day) => ({
            ...day,
            prayers: {
              ...day.prayers,
              optional: {
                ...day.prayers.optional,
                [prayer]: !day.prayers.optional[prayer],
              },
            },
          })),
        ),
      setQuranProgress: (date, done, duration) =>
        set((state) =>
          withDay(state, date, (day) => ({
            ...day,
            quran: {
              done,
              duration,
            },
          })),
        ),
      setStudyProgress: (date, name, patch) =>
        set((state) =>
          withDay(state, date, (day) => ({
            ...day,
            studies: day.studies.map((study) =>
              study.name === name
                ? {
                    ...study,
                    ...patch,
                  }
                : study,
            ),
          })),
        ),
      setReflection: (date, reflection) =>
        set((state) =>
          withDay(state, date, (day) => ({
            ...day,
            reflection,
          })),
        ),
      syncReminderPermission: async () => {
        const granted = await requestNotificationAccess();
        set((state) => ({
          settings: {
            ...state.settings,
            notificationsEnabled: granted,
          },
        }));
        return granted;
      },
      saveReminder: async (reminder, existingId) => {
        const current = get().settings.reminders.find((item) => item.id === existingId);
        if (current?.notificationId) {
          await cancelScheduledReminder(current.notificationId);
        }

        let notificationId: string | undefined;
        const reminderId = existingId ?? `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        if (reminder.enabled) {
          const canNotify = await get().syncReminderPermission();
          if (canNotify) {
            notificationId = await scheduleReminderNotification({
              ...reminder,
              id: reminderId,
            });
          }
        }

        set((state) => ({
          settings: {
            ...state.settings,
            reminders: [
              ...state.settings.reminders.filter((item) => item.id !== reminderId),
              {
                ...reminder,
                id: reminderId,
                notificationId,
              },
            ].sort((left, right) => left.time.localeCompare(right.time)),
          },
        }));
      },
      deleteReminder: async (id) => {
        const reminder = get().settings.reminders.find((item) => item.id === id);
        await cancelScheduledReminder(reminder?.notificationId);
        set((state) => ({
          settings: {
            ...state.settings,
            reminders: state.settings.reminders.filter((item) => item.id !== id),
          },
        }));
      },
      toggleReminderEnabled: async (id, enabled) => {
        const reminder = get().settings.reminders.find((item) => item.id === id);
        if (!reminder) {
          return;
        }
        await get().saveReminder({ ...reminder, enabled }, id);
      },
    }),
    {
      name: "daily-life-ibadah-tracker-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        selectedDate: state.selectedDate,
        dayMap: state.dayMap,
        settings: state.settings,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
