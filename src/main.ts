// Obsidian Partner. This file only starts things up; the work lives in core/, bits/, blocks/ and settings/.
import { Plugin } from "obsidian";
import type { PartnerSettings } from "./schemas/settings";
import { DEFAULT_SETTINGS } from "./settings/defaults";
import { PartnerSettingTab } from "./settings/SettingsTab";
import { Partner } from "./core/partner";
import { buildApi, type PartnerApi } from "./api";
import { setContext } from "./core/context";
import { refreshReadingView, registerReadingView } from "./inline/readingView";
import { refreshLivePreview, registerLivePreview } from "./inline/livePreview";

export default class PartnerPlugin extends Plugin {
  settings!: PartnerSettings;
  partner!: Partner;
  /** What others reach through app.plugins.plugins["obsidian-partner"].api (see src/api/index.ts) */
  api!: PartnerApi;

  async onload() {
    await this.loadSettings();
    setContext(this.app, this.settings);
    this.partner = new Partner(this);
    this.api = buildApi(this.partner);
    this.addSettingTab(new PartnerSettingTab(this.app, this));

    this.addCommand({
      id: "reload",
      name: "Reload scripts and blocks",
      callback: () => void this.partner.reload(),
    });

    registerReadingView(this);
    registerLivePreview(this);
    this.partner.onReload = () => {
      refreshLivePreview(this);
      refreshReadingView(this);
    };

    this.partner.start();
  }

  onunload() {
    this.partner.stop();
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}
