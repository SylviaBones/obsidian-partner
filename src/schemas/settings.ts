// The shape of Obsidian Partner's settings (saved in data.json).

export interface PartnerSettings {
  /** Vault folder holding your scripts (.js files). Each one can add commands, API functions and inline buttons. */
  scriptsFolder: string;
  /** Vault folder holding blocks you write yourself. They work the same as the built-in blocks. */
  blocksFolder: string;
}
