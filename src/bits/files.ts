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
