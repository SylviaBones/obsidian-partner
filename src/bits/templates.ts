// Bits about templates.
import { normalizePath } from "obsidian";
import { app, settings } from "../core/context";

/** The templates folder: Settings → Templates folder, else Templater's, else the core Templates plugin's. */
export function templatesFolder(): string {
  const set = settings().templatesFolder.trim();
  if (set) return normalizePath(set);
  return detectedTemplatesFolder();
}

/** The templates folder Templater or core Templates uses ("" if neither has one). */
export function detectedTemplatesFolder(): string {
  const a = app() as any;
  const found =
    a.plugins?.plugins?.["templater-obsidian"]?.settings?.templates_folder ||
    a.internalPlugins?.plugins?.templates?.instance?.options?.folder ||
    "";
  return found ? normalizePath(String(found)) : "";
}
