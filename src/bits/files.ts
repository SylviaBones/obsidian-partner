// Bits about files.
import { App, TFile, TFolder } from "obsidian";

/** Every file with this extension in a folder, subfolders included, sorted by path. Empty if the folder is missing. */
export function filesIn(app: App, folder: string, extension: string): TFile[] {
  const root = app.vault.getAbstractFileByPath(folder);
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
export async function ensureFolder(app: App, folder: string): Promise<void> {
  if (!folder || app.vault.getAbstractFileByPath(folder)) return;
  const i = folder.lastIndexOf("/");
  if (i > 0) await ensureFolder(app, folder.slice(0, i));
  await app.vault.createFolder(folder);
}
