// Turns whatever a call gives back into short text for a note.

export function showValue(v: unknown): string {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") return String(v);
  if (Array.isArray(v)) return v.length ? v.map(showValue).join(", ") : "—";
  if (typeof v === "object") {
    const o = v as any;
    const named = o.name ?? o.label ?? o.title ?? o.basename;
    if (typeof named === "string") return named;
    try {
      return JSON.stringify(v);
    } catch {
      return String(v);
    }
  }
  return String(v);
}
