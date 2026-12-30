import { todayInMinsk } from "./schedule";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function readTodayOverride(search: string): string | null {
  const value = new URLSearchParams(search).get("today");
  if (!value || !ISO_DATE.test(value)) {
    return null;
  }

  return value;
}

export function currentToday(): string {
  if (typeof window !== "undefined") {
    const override = readTodayOverride(window.location.search);
    if (override) {
      return override;
    }
  }

  return todayInMinsk();
}
