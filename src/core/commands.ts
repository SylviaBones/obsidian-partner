// Adds each script's commands to the command palette, and takes them away again before a reload.
import type { Plugin } from "obsidian";
import type { LoadedScript } from "../schemas/script";
import { report } from "./report";

/** Runs a command's function and reports any error, so one broken script can't stop the others. */
async function safely(label: string, fn: () => unknown): Promise<void> {
  try {
    await fn();
  } catch (e) {
    report(`"${label}" stopped with an error.`, e);
  }
}

export class ScriptCommands {
  private ids: string[] = [];

  constructor(private plugin: Plugin) {}

  /** Add the commands of these scripts (any from an earlier load are taken away first). */
  register(scripts: LoadedScript[]): void {
    this.clear();
    for (const s of scripts) {
      const { run, commands = [] } = s.definition;
      if (typeof run === "function") this.add(`${s.name}:run`, `Run ${s.name}`, run);
      for (const c of commands) {
        if (!c?.id || !c?.name || typeof c.run !== "function") {
          report(`a command in "${s.path}" needs an id, a name and a run function.`);
          continue;
        }
        this.add(`${s.name}:${c.id}`, c.name, c.run);
      }
    }
  }

  clear(): void {
    for (const id of this.ids) this.plugin.removeCommand(id);
    this.ids = [];
  }

  private add(id: string, name: string, fn: () => unknown): void {
    this.plugin.addCommand({ id, name, callback: () => void safely(name, fn) });
    this.ids.push(id);
  }
}
