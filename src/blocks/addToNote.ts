// Block: add text to a note, at the end or under a heading.
import type { TFile } from "obsidian";
import { app } from "../core/context";
import { getNote } from "../bits/files";
import { notice } from "./notice";

export interface AddToNoteOptions {
  /** Add it at the end of this heading's section, e.g. "Notes" or "## Notes". The heading is added if it's missing. */
  heading?: string;
}

/**
 * await op.blocks.addToNote(note, "Some text");
 * await op.blocks.addToNote("My list", "- one more", { heading: "Ideas" });
 * Leaves a blank line between the old text and the new. Gives back the note, or null if it wasn't found.
 */
export async function addToNote(note: TFile | string, text: string, options: AddToNoteOptions = {}): Promise<TFile | null> {
  const file = getNote(note);
  if (!file) {
    notice(`Couldn't find the note "${note}".`);
    return null;
  }
  const add = text.replace(/\s+$/, "");
  await app().vault.process(file, (old) => {
    if (!options.heading) return joinBlocks(old, add);

    const title = options.heading.replace(/^#+\s*/, "").trim();
    const lines = old.split("\n");
    const at = lines.findIndex((l) => /^#{1,6}\s/.test(l) && l.replace(/^#+\s*/, "").trim() === title);
    if (at === -1) return joinBlocks(old, `## ${title}\n\n${add}`);

    // The section ends at the next heading of the same or a higher level.
    const level = lines[at].match(/^#+/)![0].length;
    let end = lines.length;
    for (let i = at + 1; i < lines.length; i++) {
      const m = lines[i].match(/^(#{1,6})\s/);
      if (m && m[1].length <= level) { end = i; break; }
    }
    const before = lines.slice(0, end).join("\n");
    const after = lines.slice(end).join("\n");
    return joinBlocks(before, add) + (after ? `\n\n${after}` : "");
  });
  return file;
}

/** Old text, a blank line, new text (no blank line at the very top of an empty note). */
function joinBlocks(old: string, add: string): string {
  const trimmed = old.replace(/\s+$/, "");
  return trimmed ? `${trimmed}\n\n${add}\n` : `${add}\n`;
}
