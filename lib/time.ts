import type { TimeEntry } from "@/types/models";

export const HOURS = [...Array.from({ length: 12 }, (_, index) => index + 1), ...Array.from({ length: 11 }, (_, index) => index + 13), 0];

const pad = (value: number) => value.toString().padStart(2, "0");

export const hourToLabel = (hour: number) => {
  const period = hour >= 1 && hour <= 12 ? "AM" : "PM";
  const normalized = hour % 12 || 12;
  return `${normalized}:00 ${period}`;
};

export const toTimeValue = (hour: number, minute = 0) => `${pad(hour)}:${pad(minute)}`;

export const formatTimeLabel = (value: string) => {
  const [hourText, minuteText] = value.split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText ?? "0");
  const period = hour >= 1 && hour <= 12 ? "AM" : "PM";
  const normalized = hour % 12 || 12;
  return `${normalized}:${pad(minute)} ${period}`;
};

export const timeToMinutes = (value: string) => {
  const [hourText, minuteText] = value.split(":");
  return Number(hourText) * 60 + Number(minuteText);
};

export const getDurationMinutes = (startTime: string, endTime: string) => {
  let start = timeToMinutes(startTime);
  let end = timeToMinutes(endTime);
  if (end <= start) {
    end += 24 * 60;
  }
  return end - start;
};

export const minutesToDurationParts = (totalMinutes: number) => {
  const safeMinutes = Math.max(0, totalMinutes || 0);
  return {
    hours: Math.floor(safeMinutes / 60),
    minutes: safeMinutes % 60,
  };
};

export const normalizeDurationParts = (hoursValue: string, minutesValue: string) => {
  const hours = Math.max(0, Number(hoursValue) || 0);
  const rawMinutes = Math.max(0, Number(minutesValue) || 0);
  const overflowHours = Math.floor(rawMinutes / 60);
  return {
    hours: hours + overflowHours,
    minutes: rawMinutes % 60,
    totalMinutes: hours * 60 + rawMinutes,
  };
};

export const doesEntryCoverHour = (entry: TimeEntry, hour: number) => {
  const start = timeToMinutes(entry.startTime);
  let end = timeToMinutes(entry.endTime);
  if (end <= start) {
    end += 24 * 60;
  }

  const slotStart = hour * 60;
  const candidates = [slotStart, slotStart + 24 * 60];
  return candidates.some((candidate) => candidate >= start && candidate < end);
};

export const validateTimeEntry = (entry: Pick<TimeEntry, "title" | "startTime" | "endTime">, existing: TimeEntry[]) => {
  if (!entry.title.trim()) {
    return "Please add an activity title.";
  }

  if (entry.startTime === entry.endTime) {
    return "Start and end time cannot be the same.";
  }

  const candidateStart = timeToMinutes(entry.startTime);
  let candidateEnd = timeToMinutes(entry.endTime);
  if (candidateEnd <= candidateStart) {
    candidateEnd += 24 * 60;
  }

  const normalizedEntries = existing.flatMap((item) => {
    const start = timeToMinutes(item.startTime);
    let end = timeToMinutes(item.endTime);
    if (end <= start) {
      end += 24 * 60;
    }
    return [
      { start, end },
      { start: start + 24 * 60, end: end + 24 * 60 },
    ];
  });

  const candidates = [
    { start: candidateStart, end: candidateEnd },
    { start: candidateStart + 24 * 60, end: candidateEnd + 24 * 60 },
  ];

  const overlaps = candidates.some((candidate) =>
    normalizedEntries.some((other) => candidate.start < other.end && other.start < candidate.end),
  );

  if (overlaps) {
    return "This time range overlaps with an existing timeline entry.";
  }

  return null;
};
