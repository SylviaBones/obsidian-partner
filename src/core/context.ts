// Holds Obsidian's app and Partner's settings once the plugin starts, so bits and blocks
// don't need `app` handed to them on every call (beginner scripts stay short).
import type { App } from "obsidian";
import type { PartnerSettings } from "../schemas/settings";

let current: { app: App; settings: PartnerSettings } | null = null;

export function setContext(app: App, settings: PartnerSettings): void {
  current = { app, settings };
}

export function app(): App {
  if (!current) throw new Error("Obsidian Partner hasn't started yet.");
  return current.app;
}

export function settings(): PartnerSettings {
  if (!current) throw new Error("Obsidian Partner hasn't started yet.");
  return current.settings;
}
