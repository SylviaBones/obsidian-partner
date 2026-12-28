// One way to tell you something went wrong: a notice you can see, plus the details in the developer console.
import { Notice } from "obsidian";

export function report(message: string, error?: unknown): void {
  console.error(`[Partner] ${message}`, error ?? "");
  const why = error instanceof Error ? `\n${error.message}` : "";
  new Notice(`Partner: ${message}${why}`, 8000);
}
