// The shapes behind scripts and your own blocks.
import type { App, Editor, EditorPosition, TFile } from "obsidian";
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

/** What a button's run() is handed when you click it. */
export interface ButtonContext {
  /** The note the button is in */
  file: TFile | null;
  /** The editor, when the note is in Live Preview (not in Reading view) */
  editor?: Editor;
  /** Where the button's text starts and ends in the note (Live Preview only) */
  from?: EditorPosition;
  to?: EditorPosition;
  /** The button itself, e.g. to change its text after a click */
  el: HTMLButtonElement;
  app: App;
  obsidian: typeof import("obsidian");
}

/** A button a script offers to notes, shown wherever a note has `partner-btn-<script name>` */
export interface ScriptButton {
  /** The button's text (default: the script's name) */
  label?: string;
  run: (ctx: ButtonContext) => unknown | Promise<unknown>;
}

/**
 * What a script file gives back. Every part is optional:
 *
 *   module.exports = (op) => ({
 *     run: async () => { ... },               // adds the command "Run <file name>"
 *     commands: [{ id, name, run }],          // adds your own named commands
 *     api: { myFunction: (x) => ... },        // others reach it as op.scripts["<file name>"].myFunction
 *     button: { label: "Go", run: (ctx) => ... },  // `partner-btn-<file name>` in a note
 *   });
 *
 * module.exports can also be the object itself, without the (op) => part.
 */
export interface ScriptDefinition {
  run?: () => unknown | Promise<unknown>;
  commands?: ScriptCommand[];
  api?: Record<string, unknown>;
  /** `partner-btn-<script name>` in a note shows this button. Without one, the button runs run(). */
  button?: ScriptButton;
  /** The first Partner's button shape: { label, onClick(context) }. Still works. */
  label?: string;
  onClick?: (ctx: ButtonContext) => unknown | Promise<unknown>;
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
