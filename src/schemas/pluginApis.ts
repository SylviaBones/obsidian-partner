// The shapes behind plugin API calls (Settings → Plugin APIs).

/** A call into another plugin that you saved, so scripts and notes can use it by its label. */
export interface SavedCall {
  /** The plugin's id, e.g. "storyline" */
  pluginId: string;
  /** The plugin's level in the label, camelCase, e.g. "storyLine" (api.storyLine.…) */
  pluginKey: string;
  /** The call's own label, camelCase, e.g. "callThreads" (api.storyLine.callThreads) */
  label: string;
  /** Where the function sits inside the plugin, e.g. "codexManager.getCategories" */
  path: string;
}

/** A function found inside a plugin by the explorer. */
export interface FoundFunction {
  /** e.g. "codexManager.getCategories" */
  path: string;
  /** Its parameter names, when they can be read, e.g. ["folder", "name"] */
  params: string[];
  /** true when it comes from the plugin's own public `api` object (the most stable kind) */
  official: boolean;
}
