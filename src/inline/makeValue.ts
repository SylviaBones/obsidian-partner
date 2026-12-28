// Draws a `partner-api-<plugin>.<label>` call in a note: the call runs each time the note is shown,
// and its answer appears in place of the text.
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
  el.textContent = "…";
  Promise.resolve()
    .then(() => runCall(call, []))
    .then((v) => (el.textContent = showValue(v)))
    .catch((e) => {
      el.addClass("is-missing");
      el.textContent = label;
      el.title = `Partner: ${e instanceof Error ? e.message : String(e)}`;
      console.error(`[Partner] partner-api-${label} failed`, e);
    });
  return el;
}
