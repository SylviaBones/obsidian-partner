// Loads the blocks in your blocks folder and adds them to op.blocks.
//
// A block file gives back one function (named after the file) or several named functions.
// `op` and `app` are already there inside the file.
//   module.exports = function shout(text) { return text.toUpperCase(); };   // op.blocks.shout
//   module.exports = { shout(t) { ... }, whisper(t) { ... } };              // op.blocks.shout, op.blocks.whisper
import type { App } from "obsidian";
import type { Op } from "../schemas/script";
import { BLOCKS } from "../blocks";
import { baseName } from "../bits/folders";
import { filesIn } from "../bits/files";
import { loadModule } from "./loadModule";
import { report } from "./report";

export async function loadBlocks(app: App, folder: string, op: Op): Promise<void> {
  // Start again from the built-in blocks, so a deleted file's block goes away.
  for (const key of Object.keys(op.blocks)) delete op.blocks[key];
  Object.assign(op.blocks, BLOCKS);

  for (const file of filesIn(folder, "js")) {
    try {
      const made = loadModule(await app.vault.read(file), file.path, op);
      if (typeof made === "function") op.blocks[made.name || baseName(file.path)] = made;
      else if (made && typeof made === "object") Object.assign(op.blocks, made);
      else report(`the block file "${file.path}" didn't give back a function or an object of functions.`);
    } catch (e) {
      report(`the block file "${file.path}" couldn't load.`, e);
    }
  }
}
