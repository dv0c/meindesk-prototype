"use client"
import {Ui} from "@/builder/Preferences"


import { toast } from "sonner"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { BucketButton } from "@/builder/MediaBucket"
import { Switch } from "@/components/ui/switch"
import { saveAppearance } from "./saveAppearance"

export type Appearance = { indexable: boolean; favicon: string; social: string }
export function FeaturesSettings({
  siteId,
  owner,
  initial,
}: {
  siteId: string
  owner: boolean
  initial: Appearance
}) {
  const [saved, remember] = useState(initial)
  const [value, set] = useState(initial)
  const [status, notify] = useState("")
  const [busy, wait] = useState(false)
  const router = useRouter()
  const changed = Object.keys(value).some(
    (k) => value[k as keyof Appearance] !== saved[k as keyof Appearance],
  )
  function patch(data: Partial<Appearance>) {
    notify("")
    set({ ...value, ...data })
  }
  return (
    <form
      className="ws-settings-card"
      onSubmit={async (e) => {
        e.preventDefault()
        wait(true)
        notify("")
        try {
          const next = await saveAppearance(siteId, value)
          if (!next) {
            notify("Use an HTTPS image address or an image from this website.")
            return
          }
          remember(next)
          set(next)
          router.refresh()
          toast.success("Search and media settings saved")
        } catch {
          notify("Could not save your settings. Reload and try again.")
        } finally {
          wait(false)
        }
      }}
    >
      <h3><Ui text="Search and sharing" /></h3>
      <div className="ws-switch-line">
        <div>
          <strong><Ui text="Allow search indexing" /></strong>
          <p>
            <Ui text="Individual pages can still opt out. Turning this off asks search engines to exclude the whole website." />
          </p>
        </div>
        <Switch
          aria-label="Allow search indexing"
          checked={value.indexable}
          disabled={!owner || busy}
          onCheckedChange={(indexable) => patch({ indexable })}
        />
      </div>
      {(["favicon", "social"] as const).map((key) => (
        <div key={key} className="ws-image-field">
          <label>
            {key === "favicon" ? "Browser icon" : "Default social image"}
            <input
              value={value[key]}
              placeholder="https://"
              readOnly={!owner}
              disabled={busy}
              onChange={(e) => patch({ [key]: e.target.value })}
            />
          </label>
          {owner && (
            <BucketButton
              kind="image"
              url={"/api/team/" + siteId + "/studio"}
              choose={(items) => patch({ [key]: items[0].src })}
            />
          )}
        </div>
      ))}
      <p>
        <Ui text="Changes apply to the hosted website immediately. A page’s own sharing image takes priority." />
      </p>
      {status && <p role="alert">{status}</p>}
      {owner ? (
        <footer>
          <button
            type="button"
            disabled={!changed || busy}
            onClick={() => {
              set(saved)
              notify("")
            }}
          >
            <Ui text="Discard changes" />
          </button>
          <button className="ws-save" disabled={!changed || busy}>
            <Ui text={busy ? "Saving…" : "Save changes"}/>
          </button>
        </footer>
      ) : (
        <p><Ui text="The website owner can change these settings." /></p>
      )}
    </form>
  )
}
