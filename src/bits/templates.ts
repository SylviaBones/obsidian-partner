// Bits about templates.
import { normalizePath } from "obsidian";
import { settings } from "../core/context";
import { otherTemplatesFolder } from "../adapters/templater";

/** The templates folder: Settings → Templates folder, else Templater's, else the core Templates plugin's. */
export function templatesFolder(): string {
  const set = settings().templatesFolder.trim();
  if (set) return normalizePath(set);
  return detectedTemplatesFolder();
}

/** The templates folder Templater or core Templates uses ("" if neither has one). */
export function detectedTemplatesFolder(): string {
  const found = otherTemplatesFolder();
  return found ? normalizePath(found) : "";
}
