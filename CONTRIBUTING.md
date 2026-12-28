# Working on Obsidian Partner

You're welcome in the code itself, not only in scripts and blocks. Change things, try things, and open a pull request. This page shows where everything lives and the few house rules.

## Getting started

```
git clone https://github.com/SylviaBones/obsidian-partner.git
cd obsidian-partner
npm install
npm run dev      # rebuilds main.js on every save
```

To try it, put the repo folder (or copy `main.js`, `manifest.json` and `styles.css`) into a test vault's `.obsidian/plugins/obsidian-partner/`. The [Hot Reload](https://github.com/pjeby/hot-reload) plugin reloads Partner whenever `main.js` changes.

`npm run build` type-checks and builds once. Every pull request runs it automatically (the **Check** workflow).

## Where things live

```
src/
  main.ts            starts things up, nothing else
  core/              the engine: loads files, hands out op, adds commands, reloads
    loadModule.ts      runs a .js file with module, require, app and op ready inside it
    blocksLoader.ts    your blocks folder → op.blocks
    scriptsLoader.ts   your snippets folder → scripts
    commands.ts        a script's run() and commands → the command palette
    partner.ts         ties the above together, and reloads on file changes
    op.ts              builds op, the toolkit
    context.ts         holds app and settings, so bits don't need app passed in
    report.ts          one way to show an error (notice + console)
  bits/              tiny functions, one small job each (bits/index.ts lists them)
  blocks/            a few bits in a row that do one job (blocks/index.ts lists them)
  adapters/          the ONLY place other plugins are touched, one file per plugin
  modals/modals.ts   every modal window, together in one file
  schemas/           types and shapes, nothing that runs
  settings/          the settings page; each tab is its own file in settings/tabs/
  extras/            Settings → Extras (copying the ready-made scripts)
  pluginApis/        Settings → Plugin APIs: explore.ts finds functions in plugins, calls.ts runs saved calls
  inline/            partner-btn- and partner-api- calls inside notes (Reading view and Live Preview)
  api/               what other plugins reach through app.plugins.plugins["obsidian-partner"].api
partner-code/        ready-made snippets and blocks, built into the plugin
docs/                capabilities.md: the full list of everything
```

## Adding a bit or a block

1. Write it in its own file in `src/bits/` or `src/blocks/` (or add it to a file on the same subject), with a comment saying what it does and an example call.
2. Add it to the list in `src/bits/index.ts` or `src/blocks/index.ts`.
3. Add a row to `docs/capabilities.md`.

## House rules

- **One job per file**, with a comment at the top saying what that job is.
- **Readable over clever.** Someone new to the code should be able to follow it. Plain names, short functions, comments where the reason isn't obvious.
- **Other plugins only in `src/adapters/`.** Partner reads other plugins and asks them to do things; it never changes their settings or data.
- **Never overwrite someone's notes** without asking. Blocks that create things check first.
- **Beginner-friendly calls.** A script should read like a list of steps: `op.blocks.askName(...)`, `op.blocks.createNote(...)`.
- **Errors go through `report()`**, so people see a notice and the details are in the console with a `[Partner]` prefix.
- **Names:** camelCase labels, a dot between levels (`storyLine.callThreads`), and in notes `partner-<type>-<label>`. See "Naming" in `docs/capabilities.md`.
- Keep `docs/capabilities.md` in step with the code.

## Pull requests

Work on a branch, open a pull request into `main`, and say what it changes and how to try it. The Check workflow has to pass.
