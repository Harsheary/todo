import type { DateItem } from "../types";

export const toDateKey = (date: Date) => date.toISOString().slice(0, 10);

export const makeDateList = (days: number): DateItem[] => {
  const today = new Date();
  const items: DateItem[] = [];

  for (let i = 0; i < days; i += 1) {
    const next = new Date(today);
    next.setDate(today.getDate() + i);
    const key = toDateKey(next);
    items.push({
      key,
      label: next.getDate().toString(),
      day: next.toLocaleDateString("en-US", { weekday: "short" }),
    });
  }

  return items;
};
