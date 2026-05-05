import { FARZ_PRAYERS, OPTIONAL_PRAYERS } from "@/constants/studyItems";
import { getDurationMinutes } from "@/lib/time";
import type { DayData, SummaryMetrics, TimeEntry } from "@/types/models";

export const sortEntries = <T extends TimeEntry>(entries: T[]) =>
  [...entries].sort((left, right) => left.startTime.localeCompare(right.startTime));

export const computeSummaryMetrics = (day: DayData): SummaryMetrics => {
  const farzStatuses = FARZ_PRAYERS.map((name) => day.prayers[name]);
  return {
    totalTrackedMinutes: day.timeEntries.reduce(
      (total, entry) => total + getDurationMinutes(entry.startTime, entry.endTime),
      0,
    ),
    completedPrayers: farzStatuses.filter((status) => status === "performed").length,
    qazaPrayers: farzStatuses.filter((status) => status === "qaza").length,
    missedPrayers: farzStatuses.filter((status) => status === "missed").length,
    optionalPrayersCompleted: OPTIONAL_PRAYERS.filter((name) => day.prayers.optional[name]).length,
    quranMinutes: day.quran.duration,
    completedStudyItems: day.studies.filter((study) => study.done).length,
    studyMinutes: day.studies.reduce((total, study) => total + study.duration, 0),
    completedActivities: day.dailyActivities.length,
  };
};
