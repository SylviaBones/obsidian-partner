// One tab of Partner's settings page. Each tab lives in its own file in settings/tabs/.
import type PartnerPlugin from "../main";

export interface SettingsTabSpec {
  id: string;
  /** The tab's name on the tab bar */
  name: string;
  /** Draw the tab's settings into el. redraw() draws the whole page again. */
  render(el: HTMLElement, plugin: PartnerPlugin, redraw: () => void): void;
}
