// Bits about a note's properties (its frontmatter).
import type { TFile } from "obsidian";
import { app } from "../core/context";
import { getNote } from "./files";

/** A note's properties, e.g. props(note).type. Empty if it has none. */
export function props(note: TFile | string): Record<string, any> {
  const f = getNote(note);
  return (f && app().metadataCache.getFileCache(f)?.frontmatter) ?? {};
}

/** Does a property value match what you're looking for? Ignores upper/lower case; a list matches if any item does. */
export function matches(value: unknown, wanted: unknown): boolean {
  const norm = (x: unknown) => String(x ?? "").trim().replace(/^\[\[|\]\]$/g, "").toLowerCase();
  if (wanted === true) return value !== undefined && value !== null && value !== "";
  const list = Array.isArray(value) ? value : [value];
  const wants = Array.isArray(wanted) ? wanted : [wanted];
  return wants.some((w) => list.some((v) => norm(v) === norm(w)));
}
