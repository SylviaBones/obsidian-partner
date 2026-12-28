// Block: ask a yes/no question.
import { app } from "../core/context";
import { confirm as confirmModal } from "../modals/modals";

/** if (await op.blocks.confirm("Delete the draft?")) { ... } */
export function confirm(question: string, okText = "OK"): Promise<boolean> {
  return confirmModal(app(), question, () => {}, okText);
}
