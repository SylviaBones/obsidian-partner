// Bits about dates and times. Formats are moment.js formats: https://momentjs.com/docs/#/displaying/format/
import { moment } from "obsidian";

/** Today's date, e.g. today() = "2026-12-28", today("dddd") = "Monday". */
export function today(format = "YYYY-MM-DD"): string {
  return (moment as any)().format(format);
}

/** The time right now, e.g. now() = "14:05". */
export function now(format = "HH:mm"): string {
  return (moment as any)().format(format);
}
