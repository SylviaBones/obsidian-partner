# Obsidian Partner: everything it can do

This is the full list of what Partner offers. The README gives the overview. This page keeps the complete list, so the README can change without losing it. Later, each bit and block can get its own page in this `docs/` folder.

## Folders

Partner works from **one folder**, set in Settings → Partner folder (for example `y. Reference/partner-code`):

| Subfolder | What goes in it |
|---|---|
| `partner-snippets/` | Your scripts (`.js`), subfolders included |
| `partner-blocks/` | Blocks you write yourself (`.js`) |

Settings → Templates folder: where your templates are. If you leave it empty, Partner uses Templater's folder, or else the core Templates plugin's.

**Settings → Extras → Populate with Existing Scripts** copies Partner's ready-made snippets and blocks into those two subfolders. It shows the folder and the file list first, and it never overwrites a file you already have. The ready-made files live in the repo's `partner-code/` folder and are built into the plugin.

Partner reloads everything by itself when a file in the Partner folder changes. There's also the command **Reload scripts and blocks**, and a Reload button in Settings.

## Scripts

A script is a `.js` file in `partner-snippets/`. It gives back an object, either directly or from a function that receives `op`, the toolkit:

```js
module.exports = (op) => ({
  // Adds the command "Run <file name>"
  run: async () => {
    new op.obsidian.Notice("Hello from " + op.folders.snippets);
  },
  // Adds your own named commands
  commands: [
    { id: "hello", name: "Say hello", run: () => new op.obsidian.Notice("Hello") },
  ],
  // Functions other scripts reach as op.scripts["<file name>"].<name>
  api: {
    greet: (name) => `Hello, ${name}`,
  },
});
```

Every part is optional. `require("obsidian")` and `app` work inside scripts, as they do in other plugins' snippets.

## Your own blocks

A block file in `partner-blocks/` gives back one function, which is named after the file, or an object of named functions. Either way, they join `op.blocks`:

```js
// partner-blocks/shout.js  →  op.blocks.shout("hi") = "HI"
module.exports = (op) => (text) => text.toUpperCase();

// partner-blocks/text-tools.js  →  op.blocks.shout and op.blocks.whisper
module.exports = (op) => ({
  shout: (t) => t.toUpperCase(),
  whisper: (t) => t.toLowerCase(),
});
```

Blocks load before scripts, so every script can use them.

## `op`, the toolkit

| Part | What it is |
|---|---|
| `op.app` | Obsidian's `app` |
| `op.obsidian` | The obsidian module (`Notice`, `Modal`, `moment`, ...) |
| `op.bits` | Every bit (below) |
| `op.blocks` | Every block: built-in ones, plus yours |
| `op.scripts` | Every script's `api`, by file name |
| `op.folders` | `partner`, `snippets`, `blocks`, `templates`: the paths from Settings |

## Bits

| Bit | What it does | File |
|---|---|---|
| `cleanFolderPath(path)` | Tidies a typed folder path (no spaces or slashes at the ends) | `src/bits/folders.ts` |
| `joinPath(...parts)` | Joins folder and file names into one vault path | `src/bits/folders.ts` |
| `baseName(path)` | The file name without its folder or extension | `src/bits/folders.ts` |
| `parentFolder(path)` | The folder part of a path | `src/bits/folders.ts` |
| `ensureFolder(app, folder)` | Creates a folder (and missing parents) if it isn't there | `src/bits/files.ts` |
| `filesIn(app, folder, extension)` | Every file with that extension in a folder, subfolders included | `src/bits/files.ts` |
| `templatesFolder(app, setting?)` | The templates folder: the setting, else Templater's, else core Templates' | `src/bits/templates.ts` |

## Blocks

None built in yet. The first ones (pick from a list, a name prompt with a prefix, create from a template, find notes by property) come in step 3.

## From outside Partner

Other plugins and snippets (QuickAdd, Templater, CustomJS) reach Partner through `app.plugins.plugins["obsidian-partner"].api`:

| Call | What it does |
|---|---|
| `api.bits`, `api.blocks`, `api.scripts`, `api.folders`, `api.app` | The same as on `op` |
| `api.run("file-name")` | Runs that script's `run()` |
| `api.list()` | Every loaded script, with its commands and api |
| `api.reload()` | Loads blocks and scripts again |
