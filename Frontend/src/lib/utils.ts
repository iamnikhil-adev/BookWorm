import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "2026-12-14" to "14 Dec", read as a local date so it never slips a day. */
export function shortDate(isoDate: string) {
  return new Date(`${isoDate}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
