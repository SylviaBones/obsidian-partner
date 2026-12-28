// The one place Partner reads Obsidian's list of other plugins.
// Partner only looks at them and calls functions you chose; it never changes them.
import type { Plugin } from "obsidian";
import { app } from "../core/context";

export interface PluginInfo {
  id: string;
  name: string;
}

/** Every plugin that's installed and turned on (Partner itself left out), A to Z by name. */
export function enabledPlugins(): PluginInfo[] {
  const p = (app() as any).plugins;
  const ids: string[] = [...(p?.enabledPlugins ?? [])];
  return ids
    .filter((id) => id !== "obsidian-partner" && p.plugins?.[id])
    .map((id) => ({ id, name: p.plugins[id].manifest?.name ?? id }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** A running plugin by id, or null if it isn't turned on. */
export function pluginInstance(id: string): Plugin | null {
  return (app() as any).plugins?.plugins?.[id] ?? null;
}
