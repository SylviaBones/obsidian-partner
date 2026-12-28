// Settings → Extras: copy the ready-made scripts and blocks into your Partner folder.
import { Notice, Setting } from "obsidian";
import type { SettingsTabSpec } from "../../schemas/settingsTab";
import { joinPath } from "../../bits/folders";
import { planPopulate, populate } from "../../extras/populate";
import { confirm } from "../../modals/modals";

export const extrasTab: SettingsTabSpec = {
  id: "extras",
  name: "Extras",
  render(el, plugin) {
    const app = plugin.app;

    new Setting(el).setName("Populate with Existing Scripts").setHeading();

    new Setting(el)
      .setDesc("Adds Partner's ready-made scripts and blocks to your Partner folder. Files you already have are left alone.")
      .addButton((b) =>
        b
          .setButtonText("Add ready-made scripts…")
          .setCta()
          .onClick(async () => {
            const folder = joinPath(plugin.settings.partnerFolder);
            if (!folder) {
              new Notice("Set the Partner folder on the General tab first.");
              return;
            }
            const plan = planPopulate(app, folder);
            if (!plan.add.length) {
              new Notice(`Nothing to add: all ${plan.skip.length} files are already in ${folder}.`);
              return;
            }
            const ok = await confirm(app, "Add ready-made scripts", (box) => {
              box.createEl("p", { text: `These go into your Partner folder, ${folder}:` });
              const list = box.createEl("ul");
              for (const p of plan.add) list.createEl("li", { text: p.slice(folder.length + 1) });
              if (plan.skip.length) {
                box.createEl("p", { text: `Already there, so left alone: ${plan.skip.length} file${plan.skip.length === 1 ? "" : "s"}.` });
              }
              box.createEl("p", { text: "Is that the right folder? You can change it on the General tab." });
            }, "Add them");
            if (!ok) return;
            try {
              const created = await populate(app, folder);
              new Notice(`Added ${created.length} file${created.length === 1 ? "" : "s"} to ${folder}.`);
              await plugin.partner.reload();
            } catch (e) {
              console.error("[Partner] Populate failed", e);
              new Notice("Partner: some files couldn't be added. See the developer console.", 8000);
            }
          })
      );
  },
};
