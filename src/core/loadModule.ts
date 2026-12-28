// Runs the text of a .js file the way Node would, and gives back its module.exports.
import * as obsidian from "obsidian";

/** require() inside scripts: "obsidian" is always there; on desktop, other built-in modules work too. */
function scriptRequire(id: string): unknown {
  if (id === "obsidian") return obsidian;
  const r = (window as any).require;
  if (typeof r === "function") return r(id);
  throw new Error(`require("${id}") isn't available here.`);
}

/**
 * Runs the file with these names ready to use inside it:
 *   module, exports, require, app, op, and the short names bit (= op.bits), blc (= op.blocks), api (= op.api).
 */
export function loadModule(code: string, path: string, op: { bits: unknown; blocks: unknown; api: unknown }): unknown {
  const module: { exports: unknown } = { exports: {} };
  // The sourceURL line makes errors in the developer console point at the vault file.
  const fn = new Function("module", "exports", "require", "app", "op", "bit", "blc", "api", `${code}\n//# sourceURL=partner:///${encodeURI(path)}`);
  fn(module, module.exports, scriptRequire, (window as any).app, op, op.bits, op.blocks, op.api);
  return module.exports;
}

/** For scripts: module.exports can be the object itself, or a function (op) => object (the older shape). */
export async function resolveExport<T>(exported: unknown, op: unknown): Promise<T> {
  return (typeof exported === "function" ? await exported(op) : exported) as T;
}
