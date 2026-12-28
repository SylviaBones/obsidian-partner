// Turns your saved calls into api.<plugin>.<label>() functions for scripts and notes.
import type { SavedCall } from "../schemas/pluginApis";
import { pluginInstance } from "../adapters/plugins";

/** Run a saved call: finds the function inside the plugin each time, so it works after the plugin reloads. */
export function runCall(call: SavedCall, args: unknown[]): unknown {
  const plugin: any = pluginInstance(call.pluginId);
  if (!plugin) throw new Error(`The plugin "${call.pluginId}" isn't turned on.`);
  const steps = call.path.split(".");
  const name = steps.pop()!;
  let owner: any = plugin;
  for (const s of steps) owner = owner?.[s];
  const fn = owner?.[name];
  if (typeof fn !== "function") throw new Error(`"${call.path}" isn't in ${call.pluginId} any more (it may have changed in an update).`);
  return fn.apply(owner, args);
}

/** Fill `target` (op.api) with every saved call, grouped by plugin: target.storyLine.callThreads(...). */
export function fillApi(target: Record<string, Record<string, (...args: any[]) => unknown>>, calls: SavedCall[]): void {
  for (const key of Object.keys(target)) delete target[key];
  for (const c of calls) {
    (target[c.pluginKey] ??= {})[c.label] = (...args: unknown[]) => runCall(c, args);
  }
}

/** Names that usually only read something (getX, listX, findX, ...). Used to pick the starting autoRun. */
const READS = /^(get|list|find|count|has|is|all|read|search|lookup|show)([A-Z_]|$)/;

/** A good starting value for autoRun: on for calls whose name says they only read, off for the rest. */
export function looksReadOnly(path: string): boolean {
  return READS.test(path.split(".").pop() ?? "");
}

/** The text to copy for a saved call: in a script, or in a note. */
export function callSnippets(c: SavedCall): { code: string; note: string; direct: string } {
  return {
    code: `api.${c.pluginKey}.${c.label}()`,
    note: `\`partner-api-${c.pluginKey}.${c.label}\``,
    direct: `app.plugins.plugins["${c.pluginId}"].${c.path}()`,
  };
}

/** The saved call a note's partner-api-<plugin>.<label> means, or null. */
export function findSavedCall(calls: SavedCall[], parts: string[]): SavedCall | null {
  const [pluginKey, label] = parts;
  return calls.find((c) => c.pluginKey === pluginKey && c.label === label) ?? null;
}
