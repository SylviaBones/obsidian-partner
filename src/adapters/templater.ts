// The one place Partner touches other plugins about templates (Templater and core Templates).
// Partner only reads their settings and asks Templater to fill in a template; it never changes them.
// If Templater changes how this works, this is the only file to update.
import type { TFile } from "obsidian";
import { app } from "../core/context";

/** Templater's templates folder, else the core Templates plugin's ("" if neither has one). */
export function otherTemplatesFolder(): string {
  const a = app() as any;
  return String(
    a.plugins?.plugins?.["templater-obsidian"]?.settings?.templates_folder ||
      a.internalPlugins?.plugins?.templates?.instance?.options?.folder ||
      ""
  );
}

/** Let Templater fill in `template` into `file`. Gives back false if Templater isn't installed or fails. */
export async function runTemplater(template: TFile, file: TFile): Promise<boolean> {
  const templater = (app() as any).plugins?.plugins?.["templater-obsidian"]?.templater;
  if (!templater?.write_template_to_file) return false;
  try {
    await templater.write_template_to_file(template, file);
    return true;
  } catch (e) {
    console.warn("[Partner] Templater failed, using the basic fill-in", e);
    return false;
  }
}
