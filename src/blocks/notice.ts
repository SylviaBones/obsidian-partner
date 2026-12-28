// Block: show a short message in the corner.
import { Notice } from "obsidian";

/** notice("Saved!") shows a message for 4 seconds; notice("Saved!", 10) for 10. */
export function notice(text: string, seconds = 4): void {
  new Notice(text, seconds * 1000);
}
