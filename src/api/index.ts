// What other plugins and scripts (QuickAdd, Templater, CustomJS, ...) reach through
//   app.plugins.plugins["obsidian-partner"].api
//
//   const op = app.plugins.plugins["obsidian-partner"].api;
//   op.bits.joinPath("a", "b.md");
//   await op.run("thot-capture");                 // runs a script's run()
//   op.scripts["thot-capture"].someFunction();    // a script's api
import type { Partner } from "../core/partner";
import { report } from "../core/report";

export function buildApi(partner: Partner) {
  const op = partner.op;
  return {
    get app() { return op.app; },
    get bits() { return op.bits; },
    get blocks() { return op.blocks; },
    get scripts() { return op.scripts; },
    get folders() { return op.folders; },
    /** Your saved plugin calls, by plugin: api.storyLine.callThreads() */
    get plugins() { return op.api; },
    /** Run a script's run() by its file name. */
    run: async (name: string): Promise<unknown> => {
      const s = partner.scripts.find((x) => x.name === name);
      if (typeof s?.definition.run !== "function") {
        report(`there's no script called "${name}" with a run() function.`);
        return undefined;
      }
      return s.definition.run();
    },
    /** Every loaded script, with what it offers. */
    list: () =>
      partner.scripts.map((s) => ({
        name: s.name,
        path: s.path,
        run: typeof s.definition.run === "function",
        commands: (s.definition.commands ?? []).map((c) => c.name),
        api: Object.keys(s.definition.api ?? {}),
      })),
    /** Load your blocks and scripts again. */
    reload: () => partner.reload(),
  };
}

export type PartnerApi = ReturnType<typeof buildApi>;
