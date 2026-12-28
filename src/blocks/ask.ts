// Blocks: ask for some text.
import type { TFile } from "obsidian";
import { app } from "../core/context";
import { TextModal } from "../modals/modals";
import { props } from "../bits/props";
import { findTemplate } from "./createNote";

export interface AskOptions {
  /** Text already in the box */
  value?: string;
  /** Grey text shown while the box is empty */
  placeholder?: string;
}

/** const title = await op.blocks.ask("Project title?"); gives back null if cancelled. */
export function ask(question: string, options: AskOptions = {}): Promise<string | null> {
  return new Promise((resolve) => new TextModal(app(), question, resolve, options.value ?? "", options.placeholder ?? "").open());
}

/** QuickAdd's inputPrompt, so QuickAdd scripts carry over. */
export function inputPrompt(question: string, placeholder?: string, value?: string): Promise<string | null> {
  return ask(question, { placeholder, value });
}

export interface AskNameOptions {
  question?: string;
  /** Start the box with this prefix. Wins over the template's `prefix` property. */
  prefix?: string;
  /** A template note (name or path). If it has a `prefix: WT` property, the box starts with "WT ". */
  template?: string | TFile;
}

/**
 * Ask for a note name. The box starts with the prefix (yours, or the template's `prefix` property),
 * so you can keep it, change it or delete it. Gives back the trimmed name, or null if cancelled or empty.
 */
export async function askName(options: AskNameOptions = {}): Promise<string | null> {
  const template = options.template ? findTemplate(options.template) : null;
  const prefix = String(options.prefix ?? (template ? props(template).prefix ?? "" : "")).trim();
  const answer = await ask(options.question ?? "Name?", { value: prefix ? `${prefix} ` : "" });
  const name = answer?.trim() ?? "";
  return name && name !== prefix ? name : null;
}
