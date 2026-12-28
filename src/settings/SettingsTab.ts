import { App, PluginSettingTab, Setting } from "obsidian";
import type PartnerPlugin from "../main";
import { cleanFolderPath } from "../bits/folders";

export class PartnerSettingTab extends PluginSettingTab {
  constructor(app: App, private plugin: PartnerPlugin) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl).setName("Folders").setHeading();

    new Setting(containerEl)
      .setName("Scripts folder")
      .setDesc("Vault folder holding your .js scripts.")
      .addText((t) =>
        t
          .setPlaceholder("partner-snippets")
          .setValue(this.plugin.settings.scriptsFolder)
          .onChange(async (v) => {
            this.plugin.settings.scriptsFolder = cleanFolderPath(v);
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Blocks folder")
      .setDesc("Vault folder holding blocks you write yourself (.js files).")
      .addText((t) =>
        t
          .setPlaceholder("partner-blocks")
          .setValue(this.plugin.settings.blocksFolder)
          .onChange(async (v) => {
            this.plugin.settings.blocksFolder = cleanFolderPath(v);
            await this.plugin.saveSettings();
          })
      );
  }
}
