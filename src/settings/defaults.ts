import type { PartnerSettings } from "../schemas/settings";

export const DEFAULT_SETTINGS: PartnerSettings = {
  // The same folder the first Partner used, so existing snippets are found straight away.
  scriptsFolder: "partner-snippets",
  blocksFolder: "partner-blocks",
};
