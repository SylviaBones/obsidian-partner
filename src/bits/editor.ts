// Bits about the note you're typing in.
import { MarkdownView } from "obsidian";
import { app } from "../core/context";

/** The text you've highlighted in the open note ("" if nothing is highlighted or no note is open). */
export function selectedText(): string {
  return app().workspace.getActiveViewOfType(MarkdownView)?.editor.getSelection() ?? "";
}
