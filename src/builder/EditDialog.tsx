import { Blocks, PencilLine, X } from "lucide-react"
import { useRef, useState } from "react"

export function useEditDialog() {
  const ref = useRef<HTMLDialogElement>(null)
  const [form, set] = useState<{
    label: string
    value: string
    finish: (answer: string | null) => void
  }>()
  function ask(label: string, value = "") {
    return new Promise<string | null>((finish) => {
      set({ label, value, finish })
      ref.current?.showModal()
    })
  }
  function done(value: string | null) {
    ref.current?.close()
    form?.finish(value)
    set(undefined)
  }
  const inputDialog = (
    <dialog ref={ref} aria-label={form?.label} className="edit-dialog" onCancel={() => done(null)}>
      {form && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            done(String(new FormData(e.currentTarget).get("value") || ""))
          }}
        >
          <header>
            {form.label === "Widget name" ? <Blocks /> : <PencilLine />}
            <strong>{form.label}</strong>
            <button type="button" aria-label="Close" onClick={() => done(null)}><X /></button>
          </header>
          <label>
            {form.label === "Widget name" && <span>Use this name to find the widget in Assets.</span>}
            {form.label.includes("HTML") || form.value.includes("\n") ? (
              <textarea aria-label={form.label} autoFocus rows={6} name="value" defaultValue={form.value} />
            ) : (
              <input
                aria-label={form.label}
                autoFocus
                onFocus={(e) => e.target.select()}
                name="value"
                defaultValue={form.value}
              />
            )}
          </label>
          <footer>
            <button type="button" onClick={() => done(null)}>
              Cancel
            </button>
            <button className="ms-blue" type="submit">
              {form.label === "Widget name" ? "Create widget" : form.label.startsWith("Name this") ? "Create" : "Apply"}
            </button>
          </footer>
        </form>
      )}
    </dialog>
  )
  return { ask, inputDialog }
}
