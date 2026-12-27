import { type Doc, type Library, type Workspace } from "./model"
import { deletionBlocker } from "./documentActions"
import { useConfirmation } from "./ActionMenu"

export function useDocumentActions(
  docs: Library,
  w: Workspace | null,
  change: (fn: (docs: Library) => void) => void,
) {
  const { confirmAction, confirmation } = useConfirmation()
  function deleteDocument(d: Doc, after: () => void) {
    const reason = deletionBlocker(d, docs)
    confirmAction({
      title: reason ? "Can’t delete “" + d.title + "”" : "Delete “" + d.title + "”?",
      description:
        reason ||
        (w?.live[d.id]
          ? "This removes the " +
            d.kind +
            " from your draft. The live version stays online until you publish its removal."
          : "This will remove the " + d.kind + " from the website draft."),
      blocked: !!reason,
      label: "Delete " + d.kind,
      onConfirm: () => {
        change((next) => {
          delete next[d.id]
        })
        after()
      },
    })
  }
  return { confirmation, deleteDocument }
}
