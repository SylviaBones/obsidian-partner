// Bits about folder paths.
import { normalizePath } from "obsidian";

/** Tidy a folder path someone typed: no spaces at the ends, no slashes at the start or end. */
export function cleanFolderPath(path: string): string {
  return path.trim().replace(/^\/+|\/+$/g, "");
}

/** Join folder and file names into one vault path, e.g. joinPath("a", "b/", "c.md") = "a/b/c.md". */
export function joinPath(...parts: string[]): string {
  return normalizePath(parts.map(cleanFolderPath).filter(Boolean).join("/"));
}

/** The file name without its folder or extension, e.g. "a/b/thot-capture.js" = "thot-capture". */
export function baseName(path: string): string {
  return (path.split("/").pop() ?? path).replace(/\.[^.]+$/, "");
}

/** The folder part of a path, e.g. "a/b/c.md" = "a/b" ("" for a file at the vault root). */
export function parentFolder(path: string): string {
  const i = path.lastIndexOf("/");
  return i === -1 ? "" : path.slice(0, i);
}
