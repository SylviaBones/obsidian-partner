// Every built-in bit: a tiny function that does one small, repeatable job.
// Each bit lives in its own file in this folder; add it here so scripts can reach it as op.bits.<name>.
// docs/capabilities.md lists them all.
import { baseName, cleanFolderPath, joinPath, parentFolder } from "./folders";
import { templatesFolder } from "./templates";
import { ensureFolder, filesIn } from "./files";

export const BITS = {
  cleanFolderPath,
  joinPath,
  baseName,
  parentFolder,
  templatesFolder,
  filesIn,
  ensureFolder,
};

export type Bits = typeof BITS;
