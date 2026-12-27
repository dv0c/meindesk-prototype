"use client"
import {Ui} from "@/builder/Preferences"


import { useState } from "react"
import { ConfirmationDialog } from "@/builder/ActionMenu"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

type Props = { siteId: string; title: string }
export function WebsiteDeletionDialog({ siteId, title, close }: Props & { close: () => void }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  async function remove() {
    if (busy) return
    setBusy(true)
    setError("")
    try {
      const response = await fetch("/api/team/" + siteId, { method: "DELETE" })
      if (!response.ok) throw Error()
      close()
      toast.success("Website deleted")
      router.replace("/dashboard")
      router.refresh()
    } catch {
      setError("Could not delete the website. Check your connection and try again.")
      setBusy(false)
    }
  }
  return (
    <ConfirmationDialog
      title={"Delete “" + title + "”?"}
      description="This permanently removes the website, its content and store records. This action cannot be undone."
      label={busy ? "Deleting…" : "Delete website"}
      close={close}
      busy={busy}
      error={error}
      onConfirm={() => void remove()}
    />
  )
}

export function DeleteWebsite(props: Props) {
  const [show, setShow] = useState(false)
  return (
    <section className="ws-settings-card">
      <h3><Ui text="Delete website" /></h3>
      <p><Ui text="This permanently removes the website, including its content and store records." /></p>
      <Button
        className="mt-4 border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
        variant="outline"
        onClick={() => setShow(true)}
      >
        <Trash2 />
        <Ui text="Delete website" />
      </Button>
      {show && <WebsiteDeletionDialog {...props} close={() => setShow(false)} />}
    </section>
  )
}
