// Runs the text of a .js file the way Node would, and gives back its module.exports.
import * as obsidian from "obsidian";

/** require() inside scripts: "obsidian" is always there; on desktop, other built-in modules work too. */
function scriptRequire(id: string): unknown {
  if (id === "obsidian") return obsidian;
  const r = (window as any).require;
  if (typeof r === "function") return r(id);
  throw new Error(`require("${id}") isn't available here.`);
}

export function loadModule(code: string, path: string): unknown {
  const module: { exports: unknown } = { exports: {} };
  // The sourceURL line makes errors in the developer console point at the vault file.
  const fn = new Function("module", "exports", "require", "app", `${code}\n//# sourceURL=partner:///${encodeURI(path)}`);
  fn(module, module.exports, scriptRequire, (window as any).app);
  return module.exports;
}

/** module.exports can be the thing itself, or a function (op) => thing. */
export async function resolveExport<T>(exported: unknown, op: unknown): Promise<T> {
  return (typeof exported === "function" ? await exported(op) : exported) as T;
}
