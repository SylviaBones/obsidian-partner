// Block: create a note, from a template if you give one.
import { TFile, moment } from "obsidian";
import { app } from "../core/context";
import { ensureFolder, getNote } from "../bits/files";
import { cleanFolderPath, joinPath } from "../bits/folders";
import { safeName } from "../bits/text";
import { templatesFolder } from "../bits/templates";
import { openNote } from "./openNote";
import { notice } from "./notice";

/** A template by name ("T.Recipe"), path inside the templates folder, or full vault path. Null if not found. */
export function findTemplate(template: string | TFile): TFile | null {
  if (template instanceof TFile) return template;
  const folder = templatesFolder();
  return (folder && getNote(joinPath(folder, template))) || getNote(template);
}

export interface CreateNoteOptions {
  name: string;
  /** Folder for the new note ("" = vault root). Created if missing. */
  folder?: string;
  /** Template name or path. Templater runs on it when installed; else {{title}}, {{date}} and {{time}} are filled in. */
  template?: string | TFile;
  /** Properties to set on the new note, e.g. { type: "webthot", created: op.bits.today() } */
  properties?: Record<string, unknown>;
  /** Open the note when it's made (default yes) */
  open?: boolean;
}

/**
 * const note = await op.blocks.createNote({ name: "WT Moon water", folder: "WebThots", template: "T.WebThot" });
 * If a note with that name is already in the folder, it's opened instead, and nothing is overwritten.
 */
export async function createNote(options: CreateNoteOptions): Promise<TFile | null> {
  const name = safeName(options.name);
  if (!name) {
    notice("The note needs a name.");
    return null;
  }
  const folder = cleanFolderPath(options.folder ?? "");
  const path = joinPath(folder, `${name}.md`);
  const existing = getNote(path);
  if (existing) {
    notice(`"${name}" already exists, so it was opened instead.`);
    if (options.open !== false) await openNote(existing);
    return existing;
  }

  let template: TFile | null = null;
  if (options.template) {
    template = findTemplate(options.template);
    if (!template) notice(`Couldn't find the template "${options.template}", so the note starts empty.`, 6);
  }

  await ensureFolder(folder);
  const file = await app().vault.create(path, "");
  if (template) await applyTemplate(file, template);
  if (options.properties && Object.keys(options.properties).length) {
    await app().fileManager.processFrontMatter(file, (fm) => Object.assign(fm, options.properties));
  }
  if (options.open !== false) await openNote(file);
  return file;
}

/** Use Templater when it's installed; otherwise fill in the basics ({{title}}, {{date}}, {{time}}). */
async function applyTemplate(file: TFile, template: TFile): Promise<void> {
  const templater = (app() as any).plugins?.plugins?.["templater-obsidian"]?.templater;
  if (templater?.write_template_to_file) {
    try {
      await templater.write_template_to_file(template, file);
      return;
    } catch (e) {
      console.warn("[Partner] Templater failed, using the basic fill-in", e);
    }
  }
  const raw = await app().vault.read(template);
  const filled = raw.replace(/{{\s*(title|date|time)\s*(?::([^}]+))?}}/gi, (_m, key: string, fmt?: string) => {
    const k = key.toLowerCase();
    if (k === "title") return file.basename;
    return (moment as any)().format(fmt?.trim() || (k === "date" ? "YYYY-MM-DD" : "HH:mm"));
  });
  await app().vault.modify(file, filled);
}
