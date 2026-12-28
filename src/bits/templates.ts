// Bits about templates.
import { App, normalizePath } from "obsidian";

/** The templates folder: the setting if filled in, else Templater's, else the core Templates plugin's. */
export function templatesFolder(app: App, setting = ""): string {
  const set = setting.trim();
  if (set) return normalizePath(set);
  const a = app as any;
  const found =
    a.plugins?.plugins?.["templater-obsidian"]?.settings?.templates_folder ||
    a.internalPlugins?.plugins?.templates?.instance?.options?.folder ||
    "";
  return found ? normalizePath(String(found)) : "";
}
