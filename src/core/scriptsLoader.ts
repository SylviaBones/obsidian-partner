// Loads every script in your snippets folder. Commands and api functions are added by core/partner.ts.
import type { App } from "obsidian";
import type { LoadedScript, Op, ScriptDefinition } from "../schemas/script";
import { baseName } from "../bits/folders";
import { filesIn } from "../bits/files";
import { loadModule, resolveExport } from "./loadModule";
import { report } from "./report";

export async function loadScripts(app: App, folder: string, op: Op): Promise<LoadedScript[]> {
  const out: LoadedScript[] = [];
  for (const file of filesIn(app, folder, "js")) {
    try {
      const definition = await resolveExport<ScriptDefinition>(loadModule(await app.vault.read(file), file.path), op);
      if (!definition || typeof definition !== "object") {
        report(`the script "${file.path}" didn't give back anything Partner can use.`);
        continue;
      }
      out.push({ name: baseName(file.path), path: file.path, definition });
    } catch (e) {
      report(`the script "${file.path}" couldn't load.`, e);
    }
  }
  return out;
}
