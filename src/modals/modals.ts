// Partner's modal windows, together in one file.
import { App, FuzzySuggestModal, Modal, Setting } from "obsidian";

/** A yes/no window. Resolves true when OK is pressed, false when it's cancelled or closed. */
export class ConfirmModal extends Modal {
  private answered = false;

  constructor(
    app: App,
    private title: string,
    private fill: (el: HTMLElement) => void,
    private okText: string,
    private onAnswer: (ok: boolean) => void
  ) {
    super(app);
  }

  onOpen() {
    this.titleEl.setText(this.title);
    this.fill(this.contentEl.createDiv());
    new Setting(this.contentEl)
      .addButton((b) => b.setButtonText(this.okText).setCta().onClick(() => this.answer(true)))
      .addButton((b) => b.setButtonText("Cancel").onClick(() => this.answer(false)));
  }

  onClose() {
    this.contentEl.empty();
    if (!this.answered) this.onAnswer(false);
  }

  private answer(ok: boolean) {
    this.answered = true;
    this.onAnswer(ok);
    this.close();
  }
}

/** Open a ConfirmModal and wait for the answer. */
export function confirm(app: App, title: string, fill: (el: HTMLElement) => void, okText = "OK"): Promise<boolean> {
  return new Promise((resolve) => new ConfirmModal(app, title, fill, okText, resolve).open());
}

/** A searchable list to pick one item from. Resolves the item, or null when closed without picking. */
export class PickModal<T> extends FuzzySuggestModal<T> {
  private picked = false;

  constructor(app: App, private items: T[], private show: (item: T) => string, private onPick: (item: T | null) => void, placeholder?: string) {
    super(app);
    if (placeholder) this.setPlaceholder(placeholder);
  }

  getItems(): T[] {
    return this.items;
  }

  getItemText(item: T): string {
    return this.show(item);
  }

  onChooseItem(item: T): void {
    this.picked = true;
    this.onPick(item);
  }

  onClose(): void {
    // onChooseItem runs after onClose, so wait a moment before deciding nothing was picked.
    setTimeout(() => {
      if (!this.picked) this.onPick(null);
    }, 0);
  }
}

/** A window with one text box. Resolves the text (Enter or OK), or null when cancelled. */
export class TextModal extends Modal {
  private done = false;
  private value: string;

  constructor(app: App, private question: string, private onAnswer: (text: string | null) => void, value = "", private placeholder = "") {
    super(app);
    this.value = value;
  }

  onOpen() {
    this.titleEl.setText(this.question);
    const input = this.contentEl.createEl("input", { type: "text", cls: "partner-text-input" });
    input.value = this.value;
    input.placeholder = this.placeholder;
    input.addEventListener("input", () => (this.value = input.value));
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        this.answer(this.value);
      }
    });
    new Setting(this.contentEl)
      .addButton((b) => b.setButtonText("OK").setCta().onClick(() => this.answer(this.value)))
      .addButton((b) => b.setButtonText("Cancel").onClick(() => this.close()));
    // Put the cursor at the end, after any prefix that's already filled in.
    setTimeout(() => {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }, 0);
  }

  onClose() {
    this.contentEl.empty();
    if (!this.done) this.onAnswer(null);
  }

  private answer(text: string) {
    this.done = true;
    this.onAnswer(text);
    this.close();
  }
}
