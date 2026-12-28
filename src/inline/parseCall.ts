// Reads an inline call like `partner-btn-hello.note` from a note.
// Naming: partner-<type>-<label>, and a dot between levels inside the label (see docs/capabilities.md).

export type CallType = "btn" | "api" | "vw";

export interface InlineCall {
  type: CallType;
  /** Everything after partner-<type>-, e.g. "hello.note" */
  label: string;
  /** The label split at its dots, e.g. ["hello", "note"] */
  parts: string[];
}

const CALL = /^partner-(btn|api|vw)-([\w.-]+)$/;

/** The call in this inline-code text, or null if it isn't a Partner call. */
export function parseCall(text: string): InlineCall | null {
  const m = text.trim().match(CALL);
  if (!m) return null;
  const parts = m[2].split(".").filter(Boolean);
  if (!parts.length) return null;
  return { type: m[1] as CallType, label: m[2], parts };
}
