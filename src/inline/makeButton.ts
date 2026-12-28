// Draws a Partner button. The script is looked up again on every click,
// so a button always runs the newest version of its script after you edit it.
import * as obsidian from "obsidian";
import type { Partner } from "../core/partner";
import type { ButtonContext } from "../schemas/script";
import { findButton } from "./findButton";
import { report } from "../core/report";

/** Where the button sits, filled in by Reading view or Live Preview. */
export type ButtonPlace = Omit<ButtonContext, "el" | "app" | "obsidian">;

export function makeButton(partner: Partner, label: string, parts: string[], place: () => ButtonPlace): HTMLButtonElement {
  const found = findButton(partner.scripts, parts);
  const el = document.createElement("button");
  el.addClass("partner-btn");
  el.textContent = found?.text ?? label;
  if (!found) {
    el.addClass("is-missing");
    el.title = `Partner: nothing called "${label}" in your snippets folder yet.`;
  }

  el.addEventListener("click", async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const now = findButton(partner.scripts, parts);
    if (!now) {
      report(`there's no script or command called "${label}".`);
      return;
    }
    try {
      await now.run({ ...place(), el, app: partner.op.app, obsidian });
    } catch (err) {
      report(`the button "${label}" stopped with an error.`, err);
    }
  });
  // Keep clicks from moving the cursor into the button's text in Live Preview.
  el.addEventListener("mousedown", (e) => e.preventDefault());
  return el;
}
