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
  /**
   * true: `partner-api-…` in a note runs the call by itself every time the note is shown.
   * false (or missing): the note shows a button, and the call runs only when you click it.
   * Only turn it on for calls that just read something, never for ones that create, change or delete.
   */
  autoRun?: boolean;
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
