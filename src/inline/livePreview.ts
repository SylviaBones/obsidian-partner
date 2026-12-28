// Live Preview: shows `partner-btn-...` inline code as a button and `partner-api-...` as its answer,
// except while your cursor is inside it (then you see the text, so you can edit it).
import { editorInfoField, editorLivePreviewField } from "obsidian";
import { RangeSetBuilder, StateEffect } from "@codemirror/state";
import { Decoration, type DecorationSet, EditorView, ViewPlugin, type ViewUpdate, WidgetType } from "@codemirror/view";
import type PartnerPlugin from "../main";
import { parseCall } from "./parseCall";
import { makeButton } from "./makeButton";
import { makeValue } from "./makeValue";
import type { CallType } from "./parseCall";

const INLINE_CALL = /`(partner-(?:btn|api)-[\w.-]+)`/g;

/** Sent to every editor after a reload, so buttons redraw with the new scripts. */
const refreshButtons = StateEffect.define<null>();
/** Goes up by one on every reload; a widget from an older load is drawn again. */
let loadCount = 0;

class ButtonWidget extends WidgetType {
  private load = loadCount;

  constructor(private plugin: PartnerPlugin, private type: CallType, private label: string, private parts: string[], private from: number, private to: number) {
    super();
  }

  eq(other: ButtonWidget): boolean {
    return other.type === this.type && other.label === this.label && other.from === this.from && other.load === this.load;
  }

  toDOM(view: EditorView): HTMLElement {
    if (this.type === "api") return makeValue(this.plugin, this.label, this.parts);
    return makeButton(this.plugin.partner, this.label, this.parts, () => {
      const info = view.state.field(editorInfoField, false);
      const editor = info?.editor;
      return {
        file: info?.file ?? null,
        editor,
        from: editor?.offsetToPos(this.from),
        to: editor?.offsetToPos(this.to),
      };
    });
  }

  ignoreEvent(): boolean {
    return true; // the button handles its own clicks
  }
}

export function registerLivePreview(plugin: PartnerPlugin): void {
  const buttons = ViewPlugin.fromClass(
    class {
      decorations: DecorationSet;

      constructor(view: EditorView) {
        this.decorations = this.build(view);
      }

      update(u: ViewUpdate) {
        const refreshed = u.transactions.some((t) => t.effects.some((e) => e.is(refreshButtons)));
        if (refreshed || u.docChanged || u.viewportChanged || u.selectionSet || u.focusChanged) this.decorations = this.build(u.view);
      }

      build(view: EditorView): DecorationSet {
        const builder = new RangeSetBuilder<Decoration>();
        if (!view.state.field(editorLivePreviewField, false)) return builder.finish(); // Source mode: leave the text alone
        const cursor = view.state.selection.ranges;
        for (const { from, to } of view.visibleRanges) {
          const text = view.state.doc.sliceString(from, to);
          for (const m of text.matchAll(INLINE_CALL)) {
            const start = from + m.index!;
            const end = start + m[0].length;
            if (cursor.some((r) => r.from <= end && r.to >= start)) continue; // you're editing it
            const call = parseCall(m[1]);
            if (!call) continue;
            builder.add(start, end, Decoration.replace({ widget: new ButtonWidget(plugin, call.type, call.label, call.parts, start, end) }));
          }
        }
        return builder.finish();
      }
    },
    { decorations: (v) => v.decorations }
  );
  plugin.registerEditorExtension(buttons);
}

/** Redraw the buttons in every open note (after scripts reload). */
export function refreshLivePreview(plugin: PartnerPlugin): void {
  loadCount++;
  for (const leaf of plugin.app.workspace.getLeavesOfType("markdown")) {
    const cm = (leaf.view as any).editor?.cm as EditorView | undefined;
    cm?.dispatch({ effects: refreshButtons.of(null) });
  }
}
