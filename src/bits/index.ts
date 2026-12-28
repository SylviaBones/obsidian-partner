// Every built-in bit: a tiny function that does one small, repeatable job.
// Each bit lives in its own file in this folder; add it here so scripts can reach it as op.bits.<name>.
// docs/capabilities.md lists them all.
import { baseName, cleanFolderPath, joinPath, parentFolder } from "./folders";
import { detectedTemplatesFolder, templatesFolder } from "./templates";
import { ensureFolder, filesIn, getNote } from "./files";
import { matches, props } from "./props";
import { camelCase, safeName, withPrefix } from "./text";
import { now, today } from "./time";
import { selectedText } from "./editor";

export const BITS = {
  // folders and paths
  cleanFolderPath,
  joinPath,
  baseName,
  parentFolder,
  templatesFolder,
  detectedTemplatesFolder,
  // files
  filesIn,
  ensureFolder,
  getNote,
  // properties
  props,
  matches,
  // text
  withPrefix,
  safeName,
  camelCase,
  // time
  today,
  now,
  // the note you're typing in
  selectedText,
};

export type Bits = typeof BITS;
