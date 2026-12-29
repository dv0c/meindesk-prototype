"use client"
import { SiteIcon } from "@/builder/SiteIcon"
import { imageUrl } from "@/builder/siteSeo"
import { Ui } from "@/builder/Preferences"

import { toast } from "sonner"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { BucketButton } from "@/builder/MediaBucket"
import { Switch } from "@/components/ui/switch"
import { appearanceChanges, persistAppearance, useAppearanceSync } from "./appearanceSync"

export type Appearance = {
  indexable: boolean
  favicon: string
  social: string
  apple?: string
  titleFormat?: string
  verification?: string
}
export function FeaturesSettings({
  siteId,
  owner,
  origin,
  subdomain,
  description,
  title,
  initial,
}: {
  siteId: string
  owner: boolean
  origin: string
  subdomain: string
  description: string | null
  title: string
  initial: Appearance
}) {
  const [preview, setPreview] = useState("")
  useEffect(() => {
    const { hostname, host, protocol } = window.location
    if (
      process.env.NODE_ENV === "development" &&
      hostname === "localhost" &&
      /^[a-z0-9-]+$/i.test(subdomain)
    ) {
      setPreview(protocol + "//" + subdomain + "." + host)
    }
  }, [subdomain])
  const [saved, remember] = useState(initial)
  const [value, set] = useState(initial)
  const [status, notify] = useState("")
  const [busy, wait] = useState(false)
  const router = useRouter()
  useAppearanceSync(siteId, (fresh) => {
    set((current) => ({ ...fresh, ...appearanceChanges(saved, current) }))
    remember(fresh)
    router.refresh()
  })
  const changed = Object.keys(value).some(
    (k) => value[k as keyof Appearance] !== saved[k as keyof Appearance],
  )
  function patch(data: Partial<Appearance>) {
    notify("")
    set({ ...value, ...data })
  }
  return (
    <form
      className="web-seo"
      onSubmit={async (e) => {
        e.preventDefault()
        wait(true)
        notify("")
        try {
          const next = await persistAppearance(siteId, appearanceChanges(saved, value))
          if (!next) {
            notify("Check image URLs, title format and verification code.")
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
      <aside className="ws-settings-card web-preview">
        <h3>
          <Ui text="Search preview" />
        </h3>
        <div className="web-result">
          <div>
            <SiteIcon src={imageUrl(value.favicon)} size={30}>
              {title.slice(0, 1)}
            </SiteIcon>
            <div>
              <strong>{title}</strong>
              <p>{origin}</p>
            </div>
          </div>
          <strong>
            {(value.titleFormat || "{page} · {site}")
              .replaceAll("{page}", "Home")
              .replaceAll("{site}", title)}
          </strong>
          {description && <p>{description}</p>}
        </div>
        <p data-indexable={value.indexable}>
          <Ui
            text={
              value.indexable
                ? "Page SEO titles take priority."
                : "Search indexing is off for all pages."
            }
          />
        </p>
      </aside>
      <div className="ws-settings-card web-meta">
        <h3>
          <Ui text="SEO & sharing" />
        </h3>
        <label>
          <Ui text="Default title format" />
          <input
            value={value.titleFormat || ""}
            disabled={!owner || busy}
            maxLength={120}
            placeholder="{page} · {site}"
            onChange={(e) => patch({ titleFormat: e.target.value })}
          />
        </label>
        <p>
          <Ui text="Use {page} for the page name and {site} for your brand." />
        </p>
        <label data-agent-ignore>
          <Ui text="Google Search Console verification" />
          <input
            disabled={!owner || busy}
            autoComplete="off"
            maxLength={200}
            value={value.verification || ""}
            placeholder="Content value only"
            onChange={(e) => patch({ verification: e.target.value.trim() })}
          />
        </label>
        <div className="web-crawlers">
          {preview && (
            <>
              <a href={preview + "/robots.txt"} target="_blank" rel="noreferrer">
                <Ui text="Local" /> robots.txt ↗
              </a>
              <a href={preview + "/sitemap.xml"} target="_blank" rel="noreferrer">
                <Ui text="Local" /> sitemap.xml ↗
              </a>
            </>
          )}
          <a href={origin + "/robots.txt"} target="_blank" rel="noreferrer">
            <Ui text="Public" /> robots.txt ↗
          </a>
          <a href={origin + "/sitemap.xml"} target="_blank" rel="noreferrer">
            <Ui text="Public" /> sitemap.xml ↗
          </a>
          <a href="https://search.google.com/search-console" target="_blank" rel="noreferrer">
            Search Console ↗
          </a>
        </div>
        <p>
          <Ui text="Verify the URL prefix with the HTML tag method. Save the code, then submit sitemap.xml in Search Console." />
        </p>
        <div className="ws-switch-line">
          <div>
            <strong>
              <Ui text="Allow search indexing" />
            </strong>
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
      </div>
      <div className="ws-settings-card web-images">
        <h3>
          <Ui text="Website icons & sharing image" />
        </h3>
        {(["favicon", "apple", "social"] as const).map((key) => (
          <div key={key} className="ws-image-field">
            <label>
              {key === "favicon"
                ? "Favicon · square PNG, 64 × 64"
                : key === "apple"
                  ? "Apple touch icon · 180 × 180"
                  : "Social image · 1200 × 630"}
              <input
                value={value[key] || ""}
                placeholder="https://"
                readOnly={!owner}
                disabled={busy}
                onChange={(e) => patch({ [key]: e.target.value })}
              />
            </label>
            {imageUrl(value[key]) && (
              <SiteIcon src={value[key]} size={44}>
                <span>Image unavailable</span>
              </SiteIcon>
            )}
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
      </div>
      <div className="web-actions">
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
              <Ui text={busy ? "Saving…" : "Save changes"} />
            </button>
          </footer>
        ) : (
          <p>
            <Ui text="The website owner can change these settings." />
          </p>
        )}
      </div>
    </form>
  )
}
