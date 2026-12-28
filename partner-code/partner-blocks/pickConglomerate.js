// Block: choose a conglomerate, or make a new one.
// Lists every note with `type: conglomerate`, with "+ Create New" at the top.
// Gives back the chosen (or new) note, or null if you closed the list.
//
//   const con = await blc.pickConglomerate({ folder: "Conglomerates", template: "T.Conglomerate" });
//
// folder:   only look in this folder (and make new ones here). Leave out to look everywhere.
// template: template for new ones. Its `prefix` property (e.g. CON) starts the name box.

module.exports = async function pickConglomerate({ folder = "", template = "" } = {}) {
  const conglomerates = blc.findNotes({ where: { type: "conglomerate" }, folder: folder });

  const choice = await blc.pick(conglomerates, { createNew: true, placeholder: "Which conglomerate?" });
  if (!choice) return null; // closed the list
  if (choice !== "+ Create New") return choice;

  const name = await blc.askName({
    question: "Name of the new conglomerate?",
    template: template || undefined,
    prefix: template ? undefined : "CON", // no template? start with CON anyway
  });
  if (!name) return null;

  return blc.createNote({
    name: name,
    folder: folder,
    template: template || undefined,
    properties: { type: "conglomerate" },
    open: false,
  });
};
