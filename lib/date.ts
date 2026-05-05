export const toDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const formatLongDate = (dateKey: string) =>
  new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${dateKey}T00:00:00`));

export const shiftDateKey = (dateKey: string, amount: number) => {
  const date = new Date(`${dateKey}T00:00:00`);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
};

export const getMonthLabel = (dateKey: string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
    new Date(`${dateKey}T00:00:00`),
  );

export const getDateRangeKeys = (anchor: string, range: "daily" | "weekly" | "monthly" | "yearly") => {
  const base = new Date(`${anchor}T00:00:00`);
  const keys: string[] = [];

  if (range === "daily") {
    return [anchor];
  }

  if (range === "weekly") {
    const start = new Date(base);
    start.setDate(base.getDate() - base.getDay());
    for (let index = 0; index < 7; index += 1) {
      const current = new Date(start);
      current.setDate(start.getDate() + index);
      keys.push(toDateKey(current));
    }
    return keys;
  }

  if (range === "monthly") {
    const start = new Date(base.getFullYear(), base.getMonth(), 1);
    const end = new Date(base.getFullYear(), base.getMonth() + 1, 0);
    for (let day = 1; day <= end.getDate(); day += 1) {
      keys.push(toDateKey(new Date(start.getFullYear(), start.getMonth(), day)));
    }
    return keys;
  }

  for (let month = 0; month < 12; month += 1) {
    const end = new Date(base.getFullYear(), month + 1, 0).getDate();
    for (let day = 1; day <= end; day += 1) {
      keys.push(toDateKey(new Date(base.getFullYear(), month, day)));
    }
  }
  return keys;
};
