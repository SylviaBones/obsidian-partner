// Block: find notes by property, tag, name or folder.
import type { TFile } from "obsidian";
import { app } from "../core/context";
import { filesIn } from "../bits/files";
import { matches, props } from "../bits/props";

export interface FindOptions {
  /** Properties to match, e.g. { type: "conglomerate" }. Upper/lower case is ignored; true = has any value. */
  where?: Record<string, unknown>;
  /** Only notes in this folder (subfolders included) */
  folder?: string;
  /** Only notes with this tag (with or without #), in the text or the tags property */
  tag?: string;
  /** Only notes whose name contains this text */
  name?: string;
}

/**
 * const cons = op.blocks.findNotes({ where: { type: "conglomerate" }, folder: "Conglomerates" });
 * Gives back the notes sorted by name.
 */
export function findNotes(options: FindOptions = {}): TFile[] {
  const notes = options.folder ? filesIn(options.folder, "md") : app().vault.getMarkdownFiles();
  const tag = options.tag?.replace(/^#/, "").toLowerCase();
  const name = options.name?.toLowerCase();
  return notes
    .filter((n) => {
      if (name && !n.basename.toLowerCase().includes(name)) return false;
      if (options.where) {
        const p = props(n);
        for (const [key, wanted] of Object.entries(options.where)) if (!matches(p[key], wanted)) return false;
      }
      if (tag) {
        const cache = app().metadataCache.getFileCache(n);
        const inText = (cache?.tags ?? []).map((t) => t.tag.replace(/^#/, ""));
        const inProps = ([] as unknown[]).concat(cache?.frontmatter?.tags ?? []).map((t) => String(t).replace(/^#/, ""));
        if (![...inText, ...inProps].some((t) => t.toLowerCase() === tag || t.toLowerCase().startsWith(tag + "/"))) return false;
      }
      return true;
    })
    .sort((a, b) => a.basename.localeCompare(b.basename));
}
