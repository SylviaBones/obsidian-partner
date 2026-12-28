// Obsidian Partner. This file only starts things up; the work lives in bits/, blocks/ and settings/.
import { Plugin } from "obsidian";
import type { PartnerSettings } from "./schemas/settings";
import { DEFAULT_SETTINGS } from "./settings/defaults";
import { PartnerSettingTab } from "./settings/SettingsTab";

export default class PartnerPlugin extends Plugin {
  settings!: PartnerSettings;

  async onload() {
    await this.loadSettings();
    this.addSettingTab(new PartnerSettingTab(this.app, this));
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}
