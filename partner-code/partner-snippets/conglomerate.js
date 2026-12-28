// Adds the command "Add selection to a conglomerate".
// Highlight text in a note, run the command (or right-click, if you add it to Commander's
// editor menu), pick a conglomerate or make a new one, and the text is added to its end.

// ---- Change these to match your vault ----
const FOLDER = "Conglomerates";       // where your conglomerates live ("" = anywhere)
const TEMPLATE = "T.Conglomerate";    // template for new ones, in your templates folder ("" = none)
// ------------------------------------------

module.exports = {
  commands: [
    {
      id: "add",
      name: "Add selection to a conglomerate",
      async run() {
        const text = bit.selectedText();
        if (!text) {
          blc.notice("Highlight some text first.");
          return;
        }

        const con = await blc.pickConglomerate({ folder: FOLDER, template: TEMPLATE });
        if (!con) return; // cancelled

        await blc.addToNote(con, text);
        blc.notice("Added to " + con.basename + ".");
      },
    },
  ],
};
