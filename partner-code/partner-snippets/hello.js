// A small example script for Obsidian Partner.
// These are already here inside every script: bit (tiny helpers), blc (blocks), api (other plugins),
// op (all of them together) and app (Obsidian itself).
// It adds two commands: "Run hello" and "Hello: make a note",
// and a button for notes: write `partner-btn-hello` (in backticks) in any note.

module.exports = {
  // "Run hello": shows a message, using the shout block from partner-blocks/shout.js
  run() {
    blc.notice(blc.shout("Hello from Partner! Today is " + bit.today("dddd")));
  },

  commands: [
    {
      id: "note",
      name: "Hello: make a note",
      async run() {
        const name = await blc.askName({ question: "Name for the note?", prefix: "HI" });
        if (!name) return; // cancelled

        await blc.createNote({
          name: name,
          folder: "Partner tests",
          properties: { type: "hello", created: bit.today() },
        });
      },
    },
  ],

  // The button `partner-btn-hello` shows. ctx.file is the note the button is in.
  // (`partner-btn-hello.note` would show a button for the "note" command instead.)
  button: {
    label: "👋 Hello",
    run(ctx) {
      blc.notice("Hello from the note " + (ctx.file ? ctx.file.basename : "?"));
    },
  },

  // Other scripts can use this as op.scripts.hello.greet("Sylvia")
  api: {
    greet(name) {
      return "Hello, " + name;
    },
  },
};
