# Obsidian Partner (`obs-partner`)

Obsidian Partner is a small toolkit plugin. It doesn't do much by itself. Its job is to give your own `.js` scripts a set of ready-made **bits** and **blocks**, so that a script can be a short list of calls instead of a long page of code.

Think of it as Templater, but a script can also live on as a button, a command, or a value that updates every time you view the note. It can also be called inline, right in the middle of your text.

## The three levels

| Level | What it is | Example |
|---|---|---|
| **Bit** | A tiny function that does one small, repeatable job | today's date, the time, a note's properties |
| **Block** | One or more bits in a row that do one whole job, and nothing else | a button, pick from a list, create a note from a template |
| **Script** | Your own `.js` file in the vault: bits and blocks working together | Thot Capture, a StoryLine index button |

You can write your own blocks too. Put them in the **Blocks folder**, and they work the same as the built-in ones.

## Folders

Partner works from one folder that you choose in Settings, for example `y. Reference/partner-code`. Inside it:

| Subfolder | What goes in it |
|---|---|
| `partner-snippets/` | Your scripts |
| `partner-blocks/` | Blocks you write yourself |

Settings → Extras → **Populate with Existing Scripts** copies the ready-made snippets and blocks (from this repo's `partner-code/` folder) into yours, skipping files you already have.

Settings also has a **Templates folder**. If you leave it empty, Partner uses Templater's or core Templates' folder.

## A script in a few lines

`bit` (bits), `blc` (blocks), `api` (other plugins) and `op` (all of it) are already there inside every script and block file:

```js
// y. Reference/partner-code/partner-snippets/webthot.js  →  the command "Run webthot"
module.exports = {
  async run() {
    const name = await blc.askName({ template: "T.WebThot" });   // starts with the template's prefix, e.g. "WT "
    if (!name) return;
    await blc.createNote({ name, folder: "WebThots", template: "T.WebThot" });
  },
};
```

A block of your own is just a function:

```js
// partner-blocks/shout.js  →  blc.shout("hi") = "HI!"
module.exports = function shout(text) {
  return text.toUpperCase() + "!";
};
```

## Buttons in notes

Write `` `partner-btn-hello` `` in a note and it becomes a button that runs `hello.js`. `` `partner-btn-hello.note` `` runs that script's `note` command.

## Other plugins' functions

Settings → **Plugin APIs** lists the functions inside your other plugins. Copy one, or save it under a label like `storyLine.getCategories`. Then use it as `api.storyLine.getCategories()` in scripts, or as `` `partner-api-storyLine.getCategories` `` in a note, which shows the answer.

## Everything it can do

The full list of bits, blocks and calls is in **[docs/capabilities.md](docs/capabilities.md)**.

## Working on the code

Coders are welcome in the backend too, not only in scripts and blocks. See **[CONTRIBUTING.md](CONTRIBUTING.md)** for where everything lives and how to add a bit or block. Partner is MIT licensed.

## Building it

```
npm install
npm run dev     # rebuilds main.js every time a file changes
npm run build   # checks the types, then builds main.js once
```

To release, run `npm version patch` (or `minor`), push the tag, or publish a release with that tag on GitHub. The Release workflow attaches `main.js`, `manifest.json` and `styles.css`, ready for BRAT.
