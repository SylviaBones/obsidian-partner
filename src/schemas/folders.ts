// The subfolders inside the Partner folder. Change a name here and every part of the plugin follows.

export const SUBFOLDERS = {
  /** Your scripts (.js) */
  snippets: "partner-snippets",
  /** Blocks you write yourself (.js) */
  blocks: "partner-blocks",
} as const;

export type Subfolder = keyof typeof SUBFOLDERS;
