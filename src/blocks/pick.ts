// Block: pick one thing from a searchable list.
import type { TFile } from "obsidian";
import { app } from "../core/context";
import { PickModal } from "../modals/modals";

export interface PickOptions<T> {
  /** What to show for each item. A function, or a property name for objects. Notes show their name. */
  show?: ((item: T) => string) | string;
  /** Add a "+ Create New" line at the top. true = that text, or give your own text. Picking it gives back the text. */
  createNew?: boolean | string;
  /** Grey text in the search box */
  placeholder?: string;
}

const CREATE_NEW = "+ Create New";

/**
 * const herb = await op.blocks.pick(["Chamomile", "Mint"]);
 * const note = await op.blocks.pick(notes, { createNew: true });
 * if (note === "+ Create New") { ... }
 * Gives back null if you close the list without picking.
 */
export function pick<T>(items: T[], options: PickOptions<T> = {}): Promise<T | string | null> {
  const newText = options.createNew === true ? CREATE_NEW : options.createNew || "";
  const all: (T | string)[] = newText ? [newText, ...items] : [...items];
  const show = (item: T | string): string => {
    if (item === newText) return newText;
    if (typeof options.show === "function") return options.show(item as T);
    if (typeof options.show === "string") return String((item as any)?.[options.show] ?? "");
    if ((item as TFile)?.basename !== undefined) return (item as TFile).basename;
    return String(item);
  };
  return new Promise((resolve) => new PickModal(app(), all, show, resolve, options.placeholder).open());
}

/** QuickAdd's suggester: shows `labels`, gives back the matching item of `values` (or the label). */
export async function suggester<T>(labels: string[], values?: T[]): Promise<T | string | null> {
  const i = await pick(labels.map((_, n) => n), { show: (n) => labels[n] });
  if (i === null || typeof i === "string") return null;
  return values ? values[i] : labels[i];
}
