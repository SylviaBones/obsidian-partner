// The shape of Obsidian Partner's settings (saved in data.json).
import type { SavedCall } from "./pluginApis";

export interface PartnerSettings {
  /**
   * The one folder Partner works from, e.g. "y. Reference/partner-code".
   * Your scripts, your own blocks and (later) assets live in its subfolders (see schemas/folders.ts).
   */
  partnerFolder: string;
  /** Folder holding your templates. Empty = use Templater's folder, else the core Templates plugin's. */
  templatesFolder: string;
  /** Calls into other plugins, saved from Settings → Plugin APIs */
  savedCalls: SavedCall[];
}
