import esbuild from "esbuild";
import { builtinModules } from "module";
import { readdirSync, readFileSync, statSync } from "fs";
import { join, relative, sep } from "path";

// The ready-made scripts and blocks in partner-code/ are built into main.js, so
// Settings → Extras → "Populate with Existing Scripts" can copy them into your vault.
const EXTRAS = "partner-code";
const extrasPlugin = {
  name: "partner-extras",
  setup(build) {
    build.onResolve({ filter: /^virtual:partner-extras$/ }, () => ({ path: "partner-extras", namespace: "partner-extras" }));
    build.onLoad({ filter: /.*/, namespace: "partner-extras" }, () => {
      const files = [];
      const walk = (dir) => {
        for (const name of readdirSync(dir)) {
          const full = join(dir, name);
          if (statSync(full).isDirectory()) walk(full);
          else files.push({ path: relative(EXTRAS, full).split(sep).join("/"), content: readFileSync(full, "utf8") });
        }
      };
      walk(EXTRAS);
      return { contents: `export default ${JSON.stringify(files)};`, loader: "js", watchDirs: [EXTRAS], watchFiles: files.map((f) => join(EXTRAS, f.path)) };
    });
  },
};

const prod = process.argv[2] === "production";

const context = await esbuild.context({
  entryPoints: ["src/main.ts"],
  plugins: [extrasPlugin],
  bundle: true,
  external: [
    "obsidian",
    "electron",
    "@codemirror/autocomplete",
    "@codemirror/collab",
    "@codemirror/commands",
    "@codemirror/language",
    "@codemirror/lint",
    "@codemirror/search",
    "@codemirror/state",
    "@codemirror/view",
    "@lezer/common",
    "@lezer/highlight",
    "@lezer/lr",
    ...builtinModules,
  ],
  format: "cjs",
  target: "es2018",
  logLevel: "info",
  sourcemap: prod ? false : "inline",
  treeShaking: true,
  outfile: "main.js",
});

if (prod) {
  await context.rebuild();
  process.exit(0);
} else {
  await context.watch();
}
