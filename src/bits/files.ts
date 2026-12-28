// Bits about files and folders in the vault.
import { TFile, TFolder } from "obsidian";
import { app } from "../core/context";

/** Every file with this extension in a folder, subfolders included, sorted by path. Empty if the folder is missing. */
export function filesIn(folder: string, extension = "md"): TFile[] {
  const root = app().vault.getAbstractFileByPath(folder);
  if (!(root instanceof TFolder)) return [];
  const out: TFile[] = [];
  const walk = (f: TFolder) => {
    for (const c of f.children) {
      if (c instanceof TFolder) walk(c);
      else if (c instanceof TFile && c.extension === extension) out.push(c);
    }
  };
  walk(root);
  return out.sort((a, b) => a.path.localeCompare(b.path));
}

/** Make sure a folder exists, creating it (and any missing parents) if needed. */
export async function ensureFolder(folder: string): Promise<void> {
  if (!folder || app().vault.getAbstractFileByPath(folder)) return;
  const i = folder.lastIndexOf("/");
  if (i > 0) await ensureFolder(folder.slice(0, i));
  await app().vault.createFolder(folder);
}

/** A note by vault path, path without .md, or note name (the way links find notes). Null if none. */
export function getNote(nameOrPath: string | TFile | null | undefined): TFile | null {
  if (!nameOrPath) return null;
  if (nameOrPath instanceof TFile) return nameOrPath;
  const v = app().vault;
  const direct = v.getAbstractFileByPath(nameOrPath) ?? v.getAbstractFileByPath(`${nameOrPath}.md`);
  if (direct instanceof TFile) return direct;
  return app().metadataCache.getFirstLinkpathDest(nameOrPath.replace(/\.md$/, ""), "") ?? null;
}
