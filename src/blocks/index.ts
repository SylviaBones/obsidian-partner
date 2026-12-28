// Every built-in block: a few bits in a row that do one job (a button, pick from a list, ...).
// Each block lives in its own file in this folder; add it here so scripts can reach it as op.blocks.<name>.
// Blocks you write yourself (in the Blocks folder) join these when the loader arrives in step 2.
// The README lists them all.

export const BLOCKS = {};

export type Blocks = typeof BLOCKS;
