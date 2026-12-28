// Bits about text.

/** Put a prefix in front of a name, e.g. withPrefix("WT", "My idea") = "WT My idea". Leaves it alone if it's already there. */
export function withPrefix(prefix: string | undefined, name: string, separator = " "): string {
  const p = (prefix ?? "").trim();
  const n = name.trim();
  if (!p || n.startsWith(p)) return n;
  return `${p}${separator}${n}`;
}

/** Remove characters a note name can't have (\ / : * ? " < > | # ^ [ ]). */
export function safeName(name: string): string {
  return name.replace(/[\\/:*?"<>|#^[\]]/g, "").trim();
}
