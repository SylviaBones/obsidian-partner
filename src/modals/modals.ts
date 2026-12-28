// Partner's modal windows, together in one file.
import { App, Modal, Setting } from "obsidian";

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
