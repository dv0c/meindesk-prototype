"use client"
import { Ui } from "@/builder/Preferences"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Check, Copy } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import type { Site } from "@prisma/client"

export function GeneralSettings({
  site,
  owner,
}: {
  owner: boolean
  site: Pick<Site, "id" | "title" | "description">
}) {
  const router = useRouter()
  const [name, rename] = useState(site.title)
  const [description, describe] = useState(site.description || "")
  const [saved, remember] = useState({ name: site.title, description: site.description || "" })
  const [message, notify] = useState("")
  const [busy, wait] = useState(false)
  const [copied, mark] = useState(false)
  const dirty = name.trim() !== saved.name || description !== saved.description
  return (
    <>
      <form
        className="ws-settings-card"
        onSubmit={async (e) => {
          e.preventDefault()
          if (!owner || busy || !name.trim()) return
          notify("")
          wait(true)
          try {
            const result = await fetch("/api/team/" + site.id, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ title: name.trim(), description }),
            })
            if (!result.ok) throw Error()
            remember({ name: name.trim(), description })
            rename(name.trim())
            toast.success("Website settings saved")
            router.refresh()
          } catch {
            notify("Could not save your settings. Try again.")
          } finally {
            wait(false)
          }
        }}
      >
        <div>
          <h3>
            <Ui text="Website details" />
          </h3>
          <p>
            <Ui text="The project name and fallback description also appear in search results." />
          </p>
        </div>
        <label>
          <Ui text="Project name" />
          <input
            required
            disabled={!owner || busy}
            value={name}
            onChange={(e) => rename(e.target.value)}
            maxLength={70}
          />
        </label>
        <label>
          <Ui text="Description" />
          <textarea
            disabled={!owner || busy}
            value={description}
            onChange={(e) => describe(e.target.value)}
            maxLength={500}
            rows={5}
          />
        </label>
        <small className="web-count">{description.length} / 500</small>
        {message && <p role="alert">{message}</p>}
        {owner ? (
          <footer>
            {dirty && (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  rename(saved.name)
                  describe(saved.description)
                  notify("")
                }}
              >
                <Ui text="Discard changes" />
              </button>
            )}
            <Button className="ws-save" disabled={!name.trim() || busy || !dirty}>
              <Ui text={busy ? "Saving…" : "Save changes"} />
            </Button>
          </footer>
        ) : (
          <p>
            <Ui text="The website owner can edit this information." />
          </p>
        )}
      </form>
      <div className="ws-settings-card web-id">
        <h3>
          <Ui text="Project ID" />
        </h3>
        <div className="ws-id">
          <code>{site.id}</code>
          <Button
            size="sm"
            variant="outline"
            aria-label="Copy project ID"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(site.id)
                toast.success("Project ID copied")
                mark(true)
                setTimeout(() => mark(false), 1800)
              } catch {
                toast.error("Select and copy the project ID.")
              }
            }}
          >
            {copied ? <Check /> : <Copy />}
          </Button>
        </div>
      </div>
    </>
  )
}
