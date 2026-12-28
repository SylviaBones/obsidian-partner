// Reading view: turns `partner-btn-...` inline code into buttons, and `partner-api-...` into its answer.
import { TFile, type MarkdownPostProcessorContext } from "obsidian";
import type PartnerPlugin from "../main";
import { parseCall } from "./parseCall";
import { makeButton } from "./makeButton";
import { makeValue } from "./makeValue";

export function registerReadingView(plugin: PartnerPlugin): void {
  plugin.registerMarkdownPostProcessor((el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
    for (const code of Array.from(el.querySelectorAll("code"))) {
      if (code.parentElement?.tagName === "PRE") continue; // code blocks, not inline code
      const call = parseCall(code.textContent ?? "");
      if (call?.type === "api") {
        code.replaceWith(makeValue(plugin, call.label, call.parts));
        continue;
      }
      if (call?.type !== "btn") continue;
      const file = () => {
        const f = plugin.app.vault.getAbstractFileByPath(ctx.sourcePath);
        return { file: f instanceof TFile ? f : null };
      };
      code.replaceWith(makeButton(plugin.partner, call.label, call.parts, file));
    }
  });
}

/** Draw Reading view again in every open note (after scripts reload). */
export function refreshReadingView(plugin: PartnerPlugin): void {
  for (const leaf of plugin.app.workspace.getLeavesOfType("markdown")) {
    (leaf.view as any).previewMode?.rerender?.(true);
  }
}
