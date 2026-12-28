// Draws a `partner-api-<plugin>.<label>` call in a note.
// If the saved call has "Run by itself" on, it runs each time the note is shown and its answer
// appears in place of the text. Otherwise the note shows a button, and the call runs only on a click,
// so opening a note can never create, change or delete anything by surprise.
import type PartnerPlugin from "../main";
import { findSavedCall, runCall } from "../pluginApis/calls";
import { showValue } from "./showValue";

export function makeValue(plugin: PartnerPlugin, label: string, parts: string[]): HTMLElement {
  const el = document.createElement("span");
  el.addClass("partner-api-value");
  el.title = `partner-api-${label}`;
  const call = findSavedCall(plugin.settings.savedCalls, parts);
  if (!call) {
    el.addClass("is-missing");
    el.textContent = label;
    el.title = `Partner: no saved call "${label}". Save one in Settings → Plugin APIs.`;
    return el;
  }
  const show = () => {
    el.textContent = "…";
    void Promise.resolve()
      .then(() => runCall(call, []))
      .then((v) => (el.textContent = showValue(v)))
      .catch((e) => {
        el.addClass("is-missing");
        el.textContent = label;
        el.title = `Partner: ${e instanceof Error ? e.message : String(e)}`;
        console.error(`[Partner] partner-api-${label} failed`, e);
      });
  };
  if (call.autoRun) {
    show();
    return el;
  }

  // Not set to run by itself: a button that runs the call once, then shows the answer.
  const btn = document.createElement("button");
  btn.addClass("partner-btn");
  btn.textContent = `▶ ${label}`;
  btn.title = "Click to run this call. (Settings → Plugin APIs → Run by itself makes it run whenever the note is shown.)";
  btn.addEventListener("mousedown", (e) => e.preventDefault());
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    btn.replaceWith(el);
    show();
  });
  return btn;
}
