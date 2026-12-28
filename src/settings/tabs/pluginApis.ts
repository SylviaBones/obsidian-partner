// Settings → Plugin APIs: find functions inside your other plugins, copy them,
// and save them under a label so scripts (api.<plugin>.<label>()) and notes
// (`partner-api-<plugin>.<label>`) can use them.
import { Notice, Setting } from "obsidian";
import type { SettingsTabSpec } from "../../schemas/settingsTab";
import type { FoundFunction, SavedCall } from "../../schemas/pluginApis";
import { enabledPlugins } from "../../adapters/plugins";
import { exploreFunctions } from "../../pluginApis/explore";
import { callSnippets, looksReadOnly } from "../../pluginApis/calls";
import { camelCase } from "../../bits/text";

/** Most functions shown at once, so a huge plugin doesn't freeze the settings page. */
const SHOW_AT_MOST = 150;

/** What the explorer half of the tab remembers while it's open. */
const state = { pluginId: "", search: "" };

function copy(text: string): void {
  void navigator.clipboard.writeText(text);
  new Notice(`Copied: ${text}`);
}

/** A label not used yet by this plugin's saved calls: "getCategories", else "getCategories2", ... */
function freeLabel(calls: SavedCall[], pluginKey: string, wanted: string): string {
  const taken = new Set(calls.filter((c) => c.pluginKey === pluginKey).map((c) => c.label));
  let label = wanted;
  for (let n = 2; taken.has(label); n++) label = `${wanted}${n}`;
  return label;
}

export const pluginApisTab: SettingsTabSpec = {
  id: "plugin-apis",
  name: "Plugin APIs",
  render(el, plugin, redraw) {
    const s = plugin.settings;
    const saveCalls = async () => {
      await plugin.saveSettings();
      plugin.partner.refreshApi();
    };

    // ---- Saved calls, grouped by plugin ----
    new Setting(el).setName("Saved calls").setHeading();
    if (!s.savedCalls.length) {
      el.createEl("p", { cls: "setting-item-description", text: "None yet. Find a function below and press Save." });
    }
    const byPlugin = new Map<string, SavedCall[]>();
    for (const c of s.savedCalls) byPlugin.set(c.pluginKey, [...(byPlugin.get(c.pluginKey) ?? []), c]);
    for (const [pluginKey, calls] of byPlugin) {
      el.createEl("h4", { text: pluginKey, cls: "partner-api-group" });
      for (const c of calls) {
        const snip = callSnippets(c);
        new Setting(el)
          .setName(`${c.pluginKey}.${c.label}`)
          .setDesc(c.path)
          .addText((t) =>
            t
              .setPlaceholder("label")
              .setValue(c.label)
              .onChange(async (v) => {
                const label = camelCase(v);
                if (!label) return;
                c.label = label;
                await saveCalls();
              })
          )
          .addToggle((t) =>
            t
              .setTooltip("Run by itself: in notes, run this call every time the note is shown. Only for calls that just read something.")
              .setValue(!!c.autoRun)
              .onChange(async (v) => {
                c.autoRun = v;
                await saveCalls();
              })
          )
          .addExtraButton((b) => b.setIcon("code").setTooltip(`Copy for a script: ${snip.code}`).onClick(() => copy(snip.code)))
          .addExtraButton((b) => b.setIcon("file-text").setTooltip(`Copy for a note: ${snip.note}`).onClick(() => copy(snip.note)))
          .addExtraButton((b) =>
            b
              .setIcon("trash")
              .setTooltip("Remove this saved call")
              .onClick(async () => {
                s.savedCalls = s.savedCalls.filter((x) => x !== c);
                await saveCalls();
                redraw();
              })
          );
      }
    }
    if (s.savedCalls.length) {
      el.createEl("p", { cls: "setting-item-description", text: "Rename a label in its box (camelCase). The switch is \"Run by itself\": when it's on, a note runs the call every time it's shown; when it's off, the note shows a ▶ button instead. Keep it off for anything that creates, changes or deletes. Changes apply straight away; reopen this tab to see new names in the list." });
    }

    // ---- Find functions in a plugin ----
    new Setting(el).setName("Find calls").setHeading();
    const plugins = enabledPlugins();
    if (!state.pluginId || !plugins.some((p) => p.id === state.pluginId)) state.pluginId = plugins[0]?.id ?? "";

    let results: HTMLElement;
    const draw = () => drawResults(results, plugin, state.pluginId, state.search, saveCalls, redraw);
    new Setting(el)
      .setName("Plugin")
      .setDesc("Only plugins that are turned on are listed.")
      .addDropdown((d) => {
        for (const p of plugins) d.addOption(p.id, p.name);
        d.setValue(state.pluginId).onChange((v) => {
          state.pluginId = v;
          draw();
        });
      })
      .addSearch((sr) =>
        sr
          .setPlaceholder("Search functions…")
          .setValue(state.search)
          .onChange((v) => {
            state.search = v;
            draw();
          })
      );
    results = el.createDiv({ cls: "partner-api-results" });
    draw();
  },
};

function drawResults(
  box: HTMLElement,
  plugin: import("../../main").default,
  pluginId: string,
  search: string,
  saveCalls: () => Promise<void>,
  redraw: () => void
): void {
  box.empty();
  if (!pluginId) {
    box.createEl("p", { text: "No other plugins are turned on." });
    return;
  }
  const info = enabledPlugins().find((p) => p.id === pluginId)!;
  const q = search.trim().toLowerCase();
  const all = exploreFunctions(pluginId);
  const found: FoundFunction[] = all.filter((f) => !q || f.path.toLowerCase().includes(q));

  const official = all.some((f) => f.official);
  box.createEl("p", {
    cls: "setting-item-description",
    text: official
      ? `${info.name} has its own API (marked ★), made for others to use. The rest are its inner workings: they work, but can change when ${info.name} updates.`
      : `${info.name} has no official API, so these are its inner workings. They work, but can change when ${info.name} updates.`,
  });
  if (!found.length) {
    box.createEl("p", { text: q ? "Nothing matches that search." : "No functions found." });
    return;
  }

  for (const f of found.slice(0, SHOW_AT_MOST)) {
    const direct = `app.plugins.plugins["${pluginId}"].${f.path}(${f.params.join(", ")})`;
    new Setting(box)
      .setName(`${f.official ? "★ " : ""}${f.path}(${f.params.join(", ")})`)
      .addExtraButton((b) => b.setIcon("copy").setTooltip(`Copy: ${direct}`).onClick(() => copy(direct)))
      .addButton((b) =>
        b.setButtonText("Save").onClick(async () => {
          const pluginKey = camelCase(info.name) || camelCase(pluginId);
          const label = freeLabel(plugin.settings.savedCalls, pluginKey, camelCase(f.path.split(".").pop()!));
          plugin.settings.savedCalls.push({ pluginId, pluginKey, label, path: f.path, autoRun: looksReadOnly(f.path) });
          await saveCalls();
          new Notice(`Saved as api.${pluginKey}.${label}`);
          redraw();
        })
      );
  }
  if (found.length > SHOW_AT_MOST) {
    box.createEl("p", { cls: "setting-item-description", text: `Showing ${SHOW_AT_MOST} of ${found.length}. Search to narrow it down.` });
  }
}
