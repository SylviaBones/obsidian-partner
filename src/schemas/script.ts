// The shapes behind scripts and your own blocks.
import type { App } from "obsidian";
import type { Bits } from "../bits";

/** A command a script adds to the command palette. */
export interface ScriptCommand {
  /** Short id, unique inside its script, e.g. "capture" */
  id: string;
  /** What the command palette shows, e.g. "Capture a thought" */
  name: string;
  /** What happens when you run it */
  run: () => unknown | Promise<unknown>;
}

/**
 * What a script file gives back. Every part is optional:
 *
 *   module.exports = (op) => ({
 *     run: async () => { ... },               // adds the command "Run <file name>"
 *     commands: [{ id, name, run }],          // adds your own named commands
 *     api: { myFunction: (x) => ... },        // others reach it as op.scripts["<file name>"].myFunction
 *   });
 *
 * module.exports can also be the object itself, without the (op) => part.
 */
export interface ScriptDefinition {
  run?: () => unknown | Promise<unknown>;
  commands?: ScriptCommand[];
  api?: Record<string, unknown>;
}

/** A script once it has loaded. */
export interface LoadedScript {
  /** The file name without .js, e.g. "thot-capture" */
  name: string;
  path: string;
  definition: ScriptDefinition;
}

/**
 * The toolkit every script and block is handed (called `op`).
 * More parts join it in later steps (buttons, settings, plugin calls).
 */
export interface Op {
  app: App;
  /** The obsidian module (Notice, Modal, moment, ...), same as require("obsidian") */
  obsidian: typeof import("obsidian");
  bits: Bits;
  /** Built-in blocks, plus the ones in your blocks folder */
  blocks: Record<string, any>;
  /** The api of every loaded script, by file name */
  scripts: Record<string, Record<string, unknown>>;
  /**
   * Calls into other plugins, grouped by plugin: op.api.storyLine.callThreads().
   * Filled in by the plugin API explorer (a later step); empty for now.
   */
  api: Record<string, Record<string, (...args: any[]) => unknown>>;
  /** The Partner folder's paths, as set in Settings */
  folders: { partner: string; snippets: string; blocks: string; templates: string };
}
