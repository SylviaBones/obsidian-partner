import { App, PluginSettingTab, Setting, debounce } from "obsidian";
import type PartnerPlugin from "../main";
import { SUBFOLDERS } from "../schemas/folders";
import { cleanFolderPath } from "../bits/folders";
import { templatesFolder } from "../bits/templates";

export class PartnerSettingTab extends PluginSettingTab {
  /** Reload once you stop typing, not on every key. */
  private reloadLater = debounce(() => void this.plugin.partner.reload(), 1000, true);

  constructor(app: App, private plugin: PartnerPlugin) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    const s = this.plugin.settings;

    new Setting(containerEl).setName("Folders").setHeading();

    new Setting(containerEl)
      .setName("Partner folder")
      .setDesc(`The one folder Partner works from. Inside it: ${SUBFOLDERS.snippets}/ for your scripts and ${SUBFOLDERS.blocks}/ for your own blocks.`)
      .addText((t) =>
        t
          .setPlaceholder("y. Reference/partner-code")
          .setValue(s.partnerFolder)
          .onChange(async (v) => {
            s.partnerFolder = cleanFolderPath(v);
            await this.plugin.saveSettings();
            this.reloadLater();
          })
      );

    const detected = templatesFolder(this.app, "");
    new Setting(containerEl)
      .setName("Templates folder")
      .setDesc(detected ? `Leave empty to use ${detected} (from Templater or core Templates).` : "Folder holding your templates.")
      .addText((t) =>
        t
          .setPlaceholder(detected || "y. Reference/Templates")
          .setValue(s.templatesFolder)
          .onChange(async (v) => {
            s.templatesFolder = cleanFolderPath(v);
            await this.plugin.saveSettings();
            this.reloadLater();
          })
      );

    new Setting(containerEl)
      .setName("Reload scripts and blocks")
      .setDesc("Partner also reloads by itself when a file in the Partner folder changes.")
      .addButton((b) => b.setButtonText("Reload").onClick(() => void this.plugin.partner.reload()));
  }
}
