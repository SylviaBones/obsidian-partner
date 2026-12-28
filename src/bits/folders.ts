// Bits about folder paths.

/** Tidy a folder path someone typed: no spaces at the ends, no slashes at the start or end. */
export function cleanFolderPath(path: string): string {
  return path.trim().replace(/^\/+|\/+$/g, "");
}
