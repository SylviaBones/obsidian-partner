// Lists the functions inside another plugin, for Settings → Plugin APIs.
//
// It looks in two places:
//   1. the plugin's own `api` object, if it has one (made for others to use, so the most stable)
//   2. the plugin's inner parts, one level deep (e.g. StoryLine's codexManager.getCategories).
//      These are the plugin's own workings: they work, but can change when the plugin updates.
import { Component, Plugin } from "obsidian";
import type { FoundFunction } from "../schemas/pluginApis";
import { pluginInstance } from "../adapters/plugins";

/** Functions every Obsidian plugin has (onload, addCommand, ...), which aren't worth listing. */
const BASE = new Set<string>([
  ...Object.getOwnPropertyNames(Plugin.prototype),
  ...Object.getOwnPropertyNames(Component.prototype),
  "constructor",
]);

/** Parameter names from a function's code, e.g. "(folder, name) => ..." gives ["folder", "name"]. */
function paramsOf(fn: Function): string[] {
  const m = Function.prototype.toString.call(fn).match(/^[^(]*\(([^)]*)\)/);
  return m ? m[1].split(",").map((p: string) => p.trim().replace(/[=\s].*$/, "")).filter(Boolean) : [];
}

/** Method names on an object and its classes, stopping at the given prototype. */
function methodNames(obj: object, stopAt: object | null = Object.prototype): string[] {
  const names = new Set<string>();
  for (let p: any = obj; p && p !== stopAt && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
    for (const n of Object.getOwnPropertyNames(p)) {
      if (n === "constructor" || n.startsWith("_")) continue;
      const d = Object.getOwnPropertyDescriptor(p, n);
      if (d && typeof d.value === "function") names.add(n);
    }
  }
  return [...names];
}

/** A plain object or class instance worth looking inside (not Obsidian's app, a DOM element, a list, ...). */
function isPart(key: string, value: unknown): value is object {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  if (["app", "manifest", "api", "settings", "_events", "_children"].includes(key) || key.startsWith("_")) return false;
  if (typeof Node !== "undefined" && value instanceof Node) return false;
  return !(value instanceof Map) && !(value instanceof Set) && !(value instanceof Promise);
}

export function exploreFunctions(pluginId: string): FoundFunction[] {
  const plugin: any = pluginInstance(pluginId);
  if (!plugin) return [];
  const out: FoundFunction[] = [];
  const add = (path: string, fn: Function, official: boolean) => out.push({ path, params: paramsOf(fn), official });

  // 1. The plugin's own api object (and one level inside it)
  const api = plugin.api;
  if (api && typeof api === "object") {
    for (const key of Object.keys(api).concat(methodNames(api))) {
      const v: any = api[key];
      if (typeof v === "function") add(`api.${key}`, v, true);
      else if (v && typeof v === "object" && !Array.isArray(v)) {
        for (const k of Object.keys(v)) if (typeof v[k] === "function") add(`api.${key}.${k}`, v[k], true);
      }
    }
  }

  // 2. The plugin's own functions, then its inner parts' functions
  for (const n of methodNames(plugin, Plugin.prototype)) if (!BASE.has(n)) add(n, plugin[n], false);
  for (const key of Object.keys(plugin)) {
    const part: any = plugin[key];
    if (!isPart(key, part)) continue;
    for (const n of methodNames(part)) add(`${key}.${n}`, (part as any)[n], false);
  }

  // Same path found twice (api keys listed both ways): keep one
  const seen = new Set<string>();
  return out.filter((f) => (seen.has(f.path) ? false : (seen.add(f.path), true)));
}
