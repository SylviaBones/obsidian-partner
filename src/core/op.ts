// Builds `op`, the toolkit every script and block is handed.
import * as obsidian from "obsidian";
import type { App } from "obsidian";
import type { Op } from "../schemas/script";
import type { PartnerSettings } from "../schemas/settings";
import { SUBFOLDERS } from "../schemas/folders";
import { BITS } from "../bits";
import { BLOCKS } from "../blocks";
import { joinPath } from "../bits/folders";
import { templatesFolder } from "../bits/templates";

/** The paths of the Partner folder and its subfolders, from the settings. */
export function folderPaths(app: App, s: PartnerSettings): Op["folders"] {
  const partner = joinPath(s.partnerFolder);
  return {
    partner,
    snippets: joinPath(partner, SUBFOLDERS.snippets),
    blocks: joinPath(partner, SUBFOLDERS.blocks),
    templates: templatesFolder(app, s.templatesFolder),
  };
}

export function buildOp(app: App, settings: PartnerSettings): Op {
  return {
    app,
    obsidian,
    bits: BITS,
    blocks: { ...BLOCKS },
    scripts: {},
    folders: folderPaths(app, settings),
  };
}
