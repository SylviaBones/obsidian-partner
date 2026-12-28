// Block: open a note, or switch to it if it's already open.
import type { TFile } from "obsidian";
import { app } from "../core/context";
import { getNote } from "../bits/files";

/** openNote(note) or openNote("Name"). Opens in a new tab unless { newTab: false }. */
export async function openNote(note: TFile | string, options: { newTab?: boolean } = {}): Promise<void> {
  const file = getNote(note);
  if (!file) return;
  const ws = app().workspace;
  const open = ws.getLeavesOfType("markdown").find((leaf) => (leaf.view as any).file?.path === file.path);
  if (open) ws.setActiveLeaf(open, { focus: true });
  else await ws.getLeaf(options.newTab === false ? false : "tab").openFile(file);
}
