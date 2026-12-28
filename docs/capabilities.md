# Obsidian Partner: everything it can do

This is the full list of what Partner offers. The README gives the overview. This page keeps the complete list, so the README can change without losing it. Later, each bit and block can get its own page in this `docs/` folder.

## Naming

The same rules work in notes and in code, so a call reads the same wherever you write it.

| What | Rule | Example |
|---|---|---|
| Partner calls in notes | `partner-<type>-<label>`, with a dash between Partner's parts | `partner-btn-addTracker`, `partner-api-…`, `partner-vw-…` |
| Labels | camelCase | `callThreads`, `storyLine` |
| Levels inside a label | a dot between levels | `storyLine.callThreads` (plugin, then call) |
| In code | dots all the way | `api.storyLine.callThreads()`, `blc.pick()`, `bit.today()` |

So `partner-api-storyLine.callThreads` in a note and `api.storyLine.callThreads()` in a script are the same call. (`partner-btn-` and `partner-api-` work now. `partner-vw-` arrives in a later step.)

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

A script is a `.js` file in `partner-snippets/`. These names are already there inside the file:

| Name | What it is |
|---|---|
| `bit` | Every bit (same as `op.bits`) |
| `blc` | Every block (same as `op.blocks`) |
| `api` | Your saved plugin calls, by plugin: `api.storyLine.callThreads()` (same as `op.api`; see Plugin APIs below) |
| `op` | All of the toolkit together |
| `app` | Obsidian's `app` |

So a script can be just an object:

```js
module.exports = {
  // Adds the command "Run <file name>"
  async run() {
    const name = await blc.askName({ template: "T.WebThot" });
    if (!name) return;
    await blc.createNote({ name, folder: "WebThots", template: "T.WebThot" });
  },
  // Your own named commands
  commands: [
    { id: "hello", name: "Say hello", run() { blc.notice("Hello"); } },
  ],
  // Functions other scripts reach as op.scripts["<file name>"].<name>
  api: {
    greet(name) { return "Hello, " + name; },
  },
};
```

Every part is optional. `require("obsidian")` works too. The older shape, `module.exports = (op) => ({ ... })`, still works, so the first Partner's snippets keep loading.

## Inline buttons

Write a call in inline code (backticks) anywhere in a note. It shows as a button in Reading view and Live Preview. In Live Preview, put your cursor on it to see and edit the text again.

| In the note | The button |
|---|---|
| `` `partner-btn-hello` `` | The script `hello.js`: its `button`, or else its `run()` |
| `` `partner-btn-hello.note` `` | The command with id `note` in `hello.js` (its text is the command's name) |

A script's button:

```js
module.exports = {
  button: {
    label: "👋 Hello",        // the button's text (default: the script's name)
    run(ctx) {                // ctx: file (the note it's in), editor, from, to (Live Preview only), el (the button)
      blc.notice("Hello from " + ctx.file.basename);
    },
  },
};
```

The first Partner's snippets, `module.exports = ({ app }) => ({ label, onClick(context) })`, still work as buttons. Their old `promptTracker` helper isn't part of the new Partner (it belongs to Atelier).

A button whose script isn't there shows dimmed, with a dashed red edge. The script is looked up again on every click, so after you edit a script, its buttons run the new version.

## Plugin APIs

**Settings → Plugin APIs** finds the functions inside your other plugins (only ones that are turned on):

1. Pick a plugin and search. Functions from the plugin's own `api` object are marked ★, since they're made for others to use. The rest are the plugin's inner workings: they work, but can change when the plugin updates.
2. **Copy** copies the direct call, e.g. `app.plugins.plugins["storyline"].codexManager.getCategories()`.
3. **Save** keeps it as a saved call under a label: the plugin's name in camelCase, then the function's name, e.g. `storyLine.getCategories`. Rename the label in its box any time.

A saved call then works:

| Where | How |
|---|---|
| In a script or block | `api.storyLine.getCategories()` (or `op.api.…`) |
| In a note | `` `partner-api-storyLine.getCategories` ``: shows the answer (lists are joined with commas, things with a name show their name). With **Run by itself** on, it runs every time the note is shown; with it off, the note shows a ▶ button and runs only when clicked. |
| From other plugins | `app.plugins.plugins["obsidian-partner"].api.plugins.storyLine.getCategories()` |

**Run by itself** starts on for calls whose names say they only read (`get…`, `list…`, `find…`, `count…`, `is…`, `has…`), and off for everything else. Keep it off for anything that creates, changes or deletes, so opening a note never does that by surprise.

Each saved call has buttons to copy it for a script or for a note. Partner looks the function up again on every call, so it keeps working when the other plugin reloads. If a plugin update moves the function, the note shows the label in red, and its tooltip says why.

## Your own blocks

A block file in `partner-blocks/` gives back a function, or an object of functions. That's all there is to it:

```js
// partner-blocks/shout.js  →  blc.shout("hi") = "HI!"
module.exports = function shout(text) {
  return text.toUpperCase() + "!";
};

// partner-blocks/text-tools.js  →  blc.shout and blc.whisper
module.exports = {
  shout(t) { return t.toUpperCase(); },
  whisper(t) { return t.toLowerCase(); },
};
```

A single function is named after the function (`shout`), or after the file if the function has no name. `bit`, `blc`, `api` and `op` are there inside block files too, so your blocks can use bits and other blocks. Blocks load before scripts, so every script can use them.

## `op`, the toolkit

| Part | What it is |
|---|---|
| `op.app` | Obsidian's `app` |
| `op.obsidian` | The obsidian module (`Notice`, `Modal`, `moment`, ...) |
| `op.bits` | Every bit (below) |
| `op.blocks` | Every block: built-in ones, plus yours |
| `op.scripts` | Every script's `api`, by file name |
| `op.api` | Your saved plugin calls, grouped by plugin (Settings → Plugin APIs) |
| `op.folders` | `partner`, `snippets`, `blocks`, `templates`: the paths from Settings |

## Bits

| Bit | What it does | File |
|---|---|---|
| `cleanFolderPath(path)` | Tidies a typed folder path (no spaces or slashes at the ends) | `src/bits/folders.ts` |
| `joinPath(...parts)` | Joins folder and file names into one vault path | `src/bits/folders.ts` |
| `baseName(path)` | The file name without its folder or extension | `src/bits/folders.ts` |
| `parentFolder(path)` | The folder part of a path | `src/bits/folders.ts` |
| `templatesFolder()` | The templates folder: the setting, else Templater's, else core Templates' | `src/bits/templates.ts` |
| `detectedTemplatesFolder()` | Templater's or core Templates' folder only | `src/bits/templates.ts` |
| `filesIn(folder, extension = "md")` | Every file with that extension in a folder, subfolders included | `src/bits/files.ts` |
| `ensureFolder(folder)` | Creates a folder (and missing parents) if it isn't there | `src/bits/files.ts` |
| `getNote(nameOrPath)` | A note by path, path without `.md`, or name (the way links find notes) | `src/bits/files.ts` |
| `props(note)` | A note's properties, e.g. `op.bits.props(note).type` | `src/bits/props.ts` |
| `matches(value, wanted)` | Whether a property value matches, ignoring case (lists match if any item does) | `src/bits/props.ts` |
| `withPrefix(prefix, name, separator = " ")` | `withPrefix("WT", "Moon")` = `"WT Moon"` (left alone if it's already there) | `src/bits/text.ts` |
| `safeName(name)` | Removes characters a note name can't have | `src/bits/text.ts` |
| `camelCase(name)` | `camelCase("StoryLine")` = `"storyLine"`, `camelCase("Project Manager")` = `"projectManager"` | `src/bits/text.ts` |
| `today(format = "YYYY-MM-DD")` | Today's date, in any [moment format](https://momentjs.com/docs/#/displaying/format/) | `src/bits/time.ts` |
| `now(format = "HH:mm")` | The time right now | `src/bits/time.ts` |
| `selectedText()` | The text highlighted in the open note (`""` if none) | `src/bits/editor.ts` |

## Blocks

| Block | What it does | File |
|---|---|---|
| `notice(text, seconds = 4)` | Shows a short message in the corner | `src/blocks/notice.ts` |
| `pick(items, { show, createNew, placeholder })` | A searchable list. Gives back the picked item, or `null`. `createNew: true` adds "+ Create New" at the top, and picking it gives back that text. `show` is a function or a property name. Notes show their name. | `src/blocks/pick.ts` |
| `suggester(labels, values)` | QuickAdd's suggester: shows the labels, gives back the matching value | `src/blocks/pick.ts` |
| `ask(question, { value, placeholder })` | A text box. Gives back the text, or `null` if cancelled | `src/blocks/ask.ts` |
| `inputPrompt(question, placeholder, value)` | QuickAdd's inputPrompt | `src/blocks/ask.ts` |
| `askName({ question, prefix, template })` | Asks for a note name. The box starts with the prefix: yours, or else the template's `prefix` property (e.g. `prefix: WT`) | `src/blocks/ask.ts` |
| `confirm(question, okText = "OK")` | A yes/no window. Gives back `true` or `false` | `src/blocks/confirmBlock.ts` |
| `createNote({ name, folder, template, properties, open })` | Creates a note, from a template if given (Templater runs when installed). Missing folders are created. If the note exists, it's opened instead and never overwritten. | `src/blocks/createNote.ts` |
| `findTemplate(nameOrPath)` | A template by name, by path inside the templates folder, or by full path | `src/blocks/createNote.ts` |
| `openNote(note, { newTab })` | Opens a note, or switches to its tab if it's already open | `src/blocks/openNote.ts` |
| `addToNote(note, text, { heading })` | Adds text to the end of a note, or to the end of a heading's section (the heading is added if missing) | `src/blocks/addToNote.ts` |
| `findNotes({ where, folder, tag, name })` | Notes matching properties (`where: { type: "conglomerate" }`), a folder, a tag or part of a name, sorted by name | `src/blocks/findNotes.ts` |

## Ready-made scripts and blocks

In the repo's `partner-code/`, and added to your vault by Settings → Extras:

| File | What it does |
|---|---|
| `partner-snippets/hello.js` | Example: "Run hello", "Hello: make a note", and the button `partner-btn-hello` |
| `partner-snippets/conglomerate.js` | "Add selection to a conglomerate": adds highlighted text to a conglomerate you pick (or make). Folder and template are set at the top of the file. |
| `partner-blocks/shout.js` | Example block: `blc.shout("hi")` = `"HI!"` |
| `partner-blocks/pickConglomerate.js` | `blc.pickConglomerate({ folder, template })`: pick a `type: conglomerate` note, or make a new one |

## Other plugins

Partner only touches other plugins in `src/adapters/`, one file per plugin, so a change in their plugin is a one-file fix:

| File | What Partner does with it |
|---|---|
| `src/adapters/plugins.ts` | Reads which plugins are turned on, for Plugin APIs. Saved calls run the function you chose, and nothing else. |
| `src/adapters/templater.ts` | Reads Templater's (or core Templates') folder setting, and asks Templater to fill in a template. It never changes their settings. |

## From outside Partner

Other plugins and snippets (QuickAdd, Templater, CustomJS) reach Partner through `app.plugins.plugins["obsidian-partner"].api`:

| Call | What it does |
|---|---|
| `api.bits`, `api.blocks`, `api.scripts`, `api.folders`, `api.app` | The same as on `op` |
| `api.run("file-name")` | Runs that script's `run()` |
| `api.list()` | Every loaded script, with its commands and api |
| `api.plugins` | Your saved plugin calls, e.g. `api.plugins.storyLine.getCategories()` |
| `api.reload()` | Loads blocks and scripts again |
