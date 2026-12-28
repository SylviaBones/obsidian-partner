// Copies the ready-made scripts and blocks into your Partner folder, skipping any file that's already there.
import type { App } from "obsidian";
import extras from "virtual:partner-extras";
import { joinPath, parentFolder } from "../bits/folders";
import { ensureFolder } from "../bits/files";

export interface PopulatePlan {
  /** Vault paths that will be created */
  add: string[];
  /** Vault paths that already exist, so they are left alone */
  skip: string[];
}

/** What populating would do, without changing anything. */
export function planPopulate(app: App, partnerFolder: string): PopulatePlan {
  const plan: PopulatePlan = { add: [], skip: [] };
  for (const f of extras) {
    const path = joinPath(partnerFolder, f.path);
    (app.vault.getAbstractFileByPath(path) ? plan.skip : plan.add).push(path);
  }
  return plan;
}

/** Create the files in the plan's add list. Checks again first, so nothing is ever overwritten. */
export async function populate(app: App, partnerFolder: string): Promise<string[]> {
  const created: string[] = [];
  for (const f of extras) {
    const path = joinPath(partnerFolder, f.path);
    if (app.vault.getAbstractFileByPath(path)) continue;
    await ensureFolder(app, parentFolder(path));
    await app.vault.create(path, f.content);
    created.push(path);
  }
  return created;
}
