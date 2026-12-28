// Partner's settings page: a tab bar, then the chosen tab. Each tab lives in its own file in tabs/.
import { App, PluginSettingTab } from "obsidian";
import type PartnerPlugin from "../main";
import type { SettingsTabSpec } from "../schemas/settingsTab";
import { generalTab } from "./tabs/general";
import { extrasTab } from "./tabs/extras";
import { pluginApisTab } from "./tabs/pluginApis";

const TABS: SettingsTabSpec[] = [generalTab, pluginApisTab, extrasTab];

export class PartnerSettingTab extends PluginSettingTab {
  private current = TABS[0].id;

  constructor(app: App, private plugin: PartnerPlugin) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    const bar = containerEl.createDiv({ cls: "partner-tab-bar" });
    for (const tab of TABS) {
      const btn = bar.createEl("button", { text: tab.name, cls: "partner-tab" });
      if (tab.id === this.current) btn.addClass("is-active");
      btn.addEventListener("click", () => {
        this.current = tab.id;
        this.display();
      });
    }

    const tab = TABS.find((t) => t.id === this.current) ?? TABS[0];
    tab.render(containerEl.createDiv({ cls: "partner-tab-body" }), this.plugin, () => this.display());
  }
}
