// The meeting point: loads your blocks, then your scripts, adds their commands,
// and loads everything again when a file in the Partner folder changes.
import { debounce, type TAbstractFile } from "obsidian";
import type PartnerPlugin from "../main";
import type { LoadedScript, Op } from "../schemas/script";
import { buildOp, folderPaths } from "./op";
import { loadBlocks } from "./blocksLoader";
import { loadScripts } from "./scriptsLoader";
import { ScriptCommands } from "./commands";
import { fillApi } from "../pluginApis/calls";

export class Partner {
  readonly op: Op;
  scripts: LoadedScript[] = [];
  private commands: ScriptCommands;
  /** Runs after every reload (main.ts uses it to redraw buttons in open notes). */
  onReload: () => void = () => {};
  /** The reload in progress, so two reloads never run over each other. */
  private loading: Promise<void> = Promise.resolve();

  constructor(private plugin: PartnerPlugin) {
    this.op = buildOp(plugin.app, plugin.settings);
    this.commands = new ScriptCommands(plugin);
  }

  /** Load once the vault is ready, and watch the Partner folder for changes. */
  start(): void {
    const app = this.plugin.app;
    app.workspace.onLayoutReady(() => {
      void this.reload();
      const later = debounce(() => void this.reload(), 800, true);
      const watch = (f: TAbstractFile, oldPath?: string) => {
        const root = this.op.folders.partner + "/";
        if (f.path.startsWith(root) || oldPath?.startsWith(root)) later();
      };
      this.plugin.registerEvent(app.vault.on("modify", watch));
      this.plugin.registerEvent(app.vault.on("create", watch));
      this.plugin.registerEvent(app.vault.on("delete", watch));
      this.plugin.registerEvent(app.vault.on("rename", watch));
    });
  }

  /** Load your blocks and scripts again from scratch (after any reload already running). */
  reload(): Promise<void> {
    this.loading = this.loading.then(() => this.load());
    return this.loading;
  }

  private async load(): Promise<void> {
    const app = this.plugin.app;
    this.op.folders = folderPaths(app, this.plugin.settings);
    fillApi(this.op.api, this.plugin.settings.savedCalls);
    await loadBlocks(app, this.op.folders.blocks, this.op);
    this.scripts = await loadScripts(app, this.op.folders.snippets, this.op);

    // Each script's api, by file name. Cleared first, so a deleted script's api goes away.
    for (const key of Object.keys(this.op.scripts)) delete this.op.scripts[key];
    for (const s of this.scripts) this.op.scripts[s.name] = s.definition.api ?? {};

    this.commands.register(this.scripts);
    this.onReload();
  }

  /** Update api.<plugin>.<label> after saved calls change in Settings, and redraw calls in open notes. */
  refreshApi(): void {
    fillApi(this.op.api, this.plugin.settings.savedCalls);
    this.onReload();
  }

  stop(): void {
    this.commands.clear();
  }
}
