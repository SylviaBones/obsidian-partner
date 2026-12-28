// A small example script for Obsidian Partner.
// `op` is already here: op.bits (tiny helpers), op.blocks (bigger helpers), op.app (Obsidian).
// It adds two commands: "Run hello" and "Hello: make a note".

module.exports = {
  // "Run hello": shows a message, using the shout block from partner-blocks/shout.js
  run() {
    op.blocks.notice(op.blocks.shout("Hello from Partner! Today is " + op.bits.today("dddd")));
  },

  commands: [
    {
      id: "note",
      name: "Hello: make a note",
      async run() {
        const name = await op.blocks.askName({ question: "Name for the note?", prefix: "HI" });
        if (!name) return; // cancelled

        await op.blocks.createNote({
          name: name,
          folder: "Partner tests",
          properties: { type: "hello", created: op.bits.today() },
        });
      },
    },
  ],

  // Other scripts can use this as op.scripts.hello.greet("Sylvia")
  api: {
    greet(name) {
      return "Hello, " + name;
    },
  },
};
