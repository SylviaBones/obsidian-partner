// Bits about text.

/** Put a prefix in front of a name, e.g. withPrefix("WT", "My idea") = "WT My idea". Leaves it alone if it's already there. */
export function withPrefix(prefix: string | undefined, name: string, separator = " "): string {
  const p = (prefix ?? "").trim();
  const n = name.trim();
  if (!p || n.startsWith(p)) return n;
  return `${p}${separator}${n}`;
}

/** camelCase a name, e.g. camelCase("StoryLine") = "storyLine", camelCase("Project Manager") = "projectManager". */
export function camelCase(name: string): string {
  const words = name.split(/[^A-Za-z0-9]+/).filter(Boolean);
  return words
    .map((w, i) => (i === 0 ? w.charAt(0).toLowerCase() + w.slice(1) : w.charAt(0).toUpperCase() + w.slice(1)))
    .join("");
}

/** Remove characters a note name can't have (\ / : * ? " < > | # ^ [ ]). */
export function safeName(name: string): string {
  return name.replace(/[\\/:*?"<>|#^[\]]/g, "").trim();
}
