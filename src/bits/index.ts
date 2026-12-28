// Every built-in bit: a tiny function that does one small, repeatable job.
// Each bit lives in its own file in this folder; add it here so scripts can reach it as op.bits.<name>.
// The README lists them all.
import { cleanFolderPath } from "./folders";

export const BITS = {
  cleanFolderPath,
};

export type Bits = typeof BITS;
