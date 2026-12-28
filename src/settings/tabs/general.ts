// Settings → General: the Partner folder, the templates folder and reloading.
import { Setting, debounce } from "obsidian";
import type { SettingsTabSpec } from "../../schemas/settingsTab";
import { SUBFOLDERS } from "../../schemas/folders";
import { cleanFolderPath } from "../../bits/folders";
import { detectedTemplatesFolder } from "../../bits/templates";

export const generalTab: SettingsTabSpec = {
  id: "general",
  name: "General",
  render(el, plugin) {
    const s = plugin.settings;
    // Reload once you stop typing, not on every key.
    const reloadLater = debounce(() => void plugin.partner.reload(), 1000, true);

    new Setting(el).setName("Folders").setHeading();

    new Setting(el)
      .setName("Partner folder")
      .setDesc(`The one folder Partner works from. Inside it: ${SUBFOLDERS.snippets}/ for your scripts and ${SUBFOLDERS.blocks}/ for your own blocks.`)
      .addText((t) =>
        t
          .setPlaceholder("y. Reference/partner-code")
          .setValue(s.partnerFolder)
          .onChange(async (v) => {
            s.partnerFolder = cleanFolderPath(v);
            await plugin.saveSettings();
            reloadLater();
          })
      );

    const detected = detectedTemplatesFolder();
    new Setting(el)
      .setName("Templates folder")
      .setDesc(detected ? `Leave empty to use ${detected} (from Templater or core Templates).` : "Folder holding your templates.")
      .addText((t) =>
        t
          .setPlaceholder(detected || "y. Reference/Templates")
          .setValue(s.templatesFolder)
          .onChange(async (v) => {
            s.templatesFolder = cleanFolderPath(v);
            await plugin.saveSettings();
            reloadLater();
          })
      );

    new Setting(el)
      .setName("Reload scripts and blocks")
      .setDesc("Partner also reloads by itself when a file in the Partner folder changes.")
      .addButton((b) => b.setButtonText("Reload").onClick(() => void plugin.partner.reload()));
  },
};
