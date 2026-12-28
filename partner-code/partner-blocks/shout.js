// An example block: op.blocks.shout("hi") gives back "HI!".
// A block is just a function. Its name is the function's name (or the file's name).
module.exports = function shout(text) {
  return String(text).toUpperCase() + "!";
};
