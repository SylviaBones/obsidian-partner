// A test script for Obsidian Partner, step 2.
// Adds the commands "Run hello" and "Hello: show today", and an api function.
module.exports = (op) => ({
  run: () => new op.obsidian.Notice(op.blocks.shout("hello from Partner!")),
  commands: [
    {
      id: "today",
      name: "Hello: show today",
      run: () => new op.obsidian.Notice(op.obsidian.moment().format("dddd, LL")),
    },
  ],
  // Other scripts: op.scripts.hello.greet("Sylvia")
  api: {
    greet: (name) => `Hello, ${name}`,
  },
});
