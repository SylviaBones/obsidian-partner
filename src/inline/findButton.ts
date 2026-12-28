// Works out what a `partner-btn-<label>` button shows and does.
//
//   partner-btn-hello        the script hello.js: its button, else its run() (or the first Partner's onClick)
//   partner-btn-hello.note   the command "note" in hello.js
import type { ButtonContext, LoadedScript } from "../schemas/script";

export interface FoundButton {
  text: string;
  run: (ctx: ButtonContext) => unknown;
}

export function findButton(scripts: LoadedScript[], parts: string[]): FoundButton | null {
  const [scriptName, commandId] = parts;
  const script = scripts.find((s) => s.name === scriptName);
  if (!script) return null;
  const d = script.definition;

  if (commandId) {
    const command = (d.commands ?? []).find((c) => c.id === commandId);
    return command ? { text: command.name, run: () => command.run() } : null;
  }
  if (d.button && typeof d.button.run === "function") {
    return { text: d.button.label ?? script.name, run: d.button.run };
  }
  if (typeof d.onClick === "function") return { text: d.label ?? script.name, run: d.onClick };
  if (typeof d.run === "function") return { text: d.label ?? script.name, run: () => d.run!() };
  return null;
}
