// Every built-in block: a few bits in a row that do one job (pick from a list, ask for a name, ...).
// Each block lives in its own file in this folder; add it here so scripts can reach it as op.blocks.<name>.
// Blocks in your own blocks folder are added on top of these (core/blocksLoader.ts).
// docs/capabilities.md lists them all.
import { notice } from "./notice";
import { pick, suggester } from "./pick";
import { ask, askName, inputPrompt } from "./ask";
import { confirm } from "./confirmBlock";
import { createNote, findTemplate } from "./createNote";
import { openNote } from "./openNote";
import { findNotes } from "./findNotes";
import { addToNote } from "./addToNote";

export const BLOCKS: Record<string, any> = {
  // talking with you
  notice,
  pick,
  suggester,
  ask,
  inputPrompt,
  askName,
  confirm,
  // notes
  createNote,
  findTemplate,
  openNote,
  findNotes,
  addToNote,
};
