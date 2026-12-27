import { useInstallations } from "./useInstallations"
import { MotionComments } from "./MotionComments"
import type { CommunityPost, CreatorProfile } from "./motionLibrary"
import { Heart, Bookmark } from "lucide-react"
import { pack, unpack, type Entry } from "./motionLibrary"
import type { useMotionLibrary } from "./useMotionLibrary"
import { SplitText, splitPresets, type SplitConfig } from "./SplitText"
import { memo, useEffect, useRef, useState, type PointerEvent } from "react"
import { GripVertical, Search, X, Trash2 } from "lucide-react"
import { properties, propertyChannels, rest, sample, type Frame } from "./timeline"
import type { MotionPreset } from "./keyGroups"

import { effects, text, scroll, depth, enter, out } from "./motionCatalog"
export { effects } from "./motionCatalog"
export type SplitPreset = { name: string; config: SplitConfig; art: string; customId?: string }
type Drag = (e: PointerEvent, p: MotionPreset | SplitPreset) => void
export const Card = memo(function Card({
  effect: p,
  drag,
}: {
  effect: MotionPreset & { art: string; category: string }
  drag: Drag
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const raf = useRef(0)
  function stop() {
    cancelAnimationFrame(raf.current)
    ref.current?.removeAttribute("style")
  }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  function preview() {
    stop()
    const start = performance.now()
    const tracks = properties.map(
      (prop) => [prop, p.keys.filter((k) => k.prop === prop).map((k) => k.frame)] as const,
    )
    function paint(now: number) {
      if (!ref.current) return
      const at = Math.min(1000, ((now - start) % 1850) / 1.55)
      const pose = { ...rest }
      for (const [prop, frames] of tracks) {
        const f = sample(frames, at)
        for (const c of propertyChannels[prop]) pose[c] = f[c]
      }
      Object.assign(ref.current.style, {
        transform: `translate(${pose.x * 0.4}px,${pose.y * 0.34}px) rotate(${pose.rotate}deg) scale(${pose.scale / 100})`,
        opacity: pose.opacity / 100,
        filter: `blur(${pose.blur * 0.4}px)`,
      })
      ref.current.parentElement!.style.setProperty("--played", at / 10 + "%")
      raf.current = requestAnimationFrame(paint)
    }
    raf.current = requestAnimationFrame(paint)
  }
  return (
    <div
      className="fx-store-card"
      tabIndex={0}
      onPointerEnter={preview}
      onPointerLeave={stop}
      onFocus={preview}
      onBlur={stop}
      onPointerDown={(e) => {
        stop()
        drag(e, p)
      }}
    >
      <div className="fx-art">
        <span ref={ref}>
          {p.category === text || "customId" in p ? (
            p.art
          ) : (
            <img draggable={false} src={"/images/templates/" + p.art + ".webp"} alt="" />
          )}
        </span>
      </div>
      <b>
        {p.name}
        <GripVertical />
      </b>
      <small>{p.category}</small>
    </div>
  )
})
export function SplitCard({
  p,
  drag,
  remove,
}: {
  p: SplitPreset
  drag: Drag
  remove?: () => void
}) {
  const [active, set] = useState(false)
  return (
    <div
      tabIndex={0}
      className="fx-store-card fx-split-card"
      onPointerEnter={() => set(true)}
      onPointerLeave={() => set(false)}
      onFocus={() => set(true)}
      onBlur={() => set(false)}
      onPointerDown={(e) => {
        set(false)
        drag(e, p)
      }}
    >
      <div className="fx-art">
        <div>
          {active ? (
            <SplitText
              text={p.art}
              config={p.config}
              data={{ timelineMs: "1650", timelineLoop: "yes" }}
            />
          ) : (
            p.art
          )}
        </div>
      </div>
      <b>
        {p.name}
        <GripVertical />
      </b>
      <small>
        {p.customId ? p.config.sourceCount : "Split"} · {p.config.mode}
      </small>
      {p.customId && remove && (
        <button className="split-delete" aria-label={"Delete " + p.name} onClick={remove}>
          <Trash2 />
        </button>
      )}
    </div>
  )
}
export function MotionStore({
  library,
  initialCustom,
  drag,
  close,
  scrolling,
}: {
  library: ReturnType<typeof useMotionLibrary>
  initialCustom: boolean
  drag: Drag
  close: () => void
  scrolling: boolean
}) {
  const { ids: installed } = useInstallations()
  const [category, choose] = useState(initialCustom ? "Custom" : "All"),
    [q, search] = useState("")
  const items = effects.filter(
    (p) =>
      (category === "All" ||
        (category === "Installed" && installed.includes("motion:" + p.name)) ||
        category === p.category) &&
      (p.name + " " + p.category).toLowerCase().includes(q.trim().toLowerCase()),
  )
  const [folder, setFolder] = useState(""),
    [tag, setTag] = useState(""),
    [editing, edit] = useState(""),
    [note, notify] = useState("")
  const file = useRef<HTMLInputElement>(null)
  const { items: custom, save } = library
  const filters = category === "Custom"
  const matches = (value: string) => value.toLowerCase().includes(q.trim().toLowerCase())
  const visible = custom.filter(
    (p) =>
      (filters
        ? (!folder || folder === p.folder) && (!tag || tag === p.category)
        : category === "All" || ("config" in p && ["Split Text", text].includes(category))) &&
      matches(
        [
          p.name,
          p.folder,
          p.category,
          "config" in p ? "split text " + p.config.mode : "keyframes",
        ].join(" "),
      ),
  )
  const splits = splitPresets.filter(
    (p) =>
      (["All", "Split Text", text].includes(category) ||
        (category === "Installed" && installed.includes("split:" + p.name))) &&
      matches(p.name + " split text " + p.config.mode),
  )
  const options = (key: "folder" | "category") =>
    [...new Set(custom.map((p) => p[key]).filter(Boolean))].sort().map((v) => (
      <option key={v} value={v}>
        {v}
      </option>
    ))
  function download(entries: Entry[]) {
    const link = document.createElement("a")
    link.href = URL.createObjectURL(new Blob([pack(entries)], { type: "application/json" }))
    link.download = "motion-presets.json"
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  function reset() {
    setFolder("")
    setTag("")
    search("")
    edit("")
  }
  function remove(id: string) {
    save(custom.filter((p) => p.customId !== id))
  }
  const community = category === "Community"
  const profilePanel = useRef<HTMLElement>(null)
  const [creator, showCreator] = useState("")
  useEffect(() => {
    if (creator) profilePanel.current?.scrollIntoView({ block: "nearest" })
  }, [creator])
  const [profile, setProfile] = useState<CreatorProfile | null>(null)
  const [thread, discuss] = useState<CommunityPost | null>(null)
  function navigate(next: string, author = "") {
    showCreator(author)
    setProfile(null)
    discuss(null)
    setFilter(next)
    setPage(0)
    setNotice("")
    setConfirm("")
    search("")
    setFeed([])
    setMore(false)
  }
  const [feed, setFeed] = useState<CommunityPost[]>([])
  const [filter, setFilter] = useState("Latest")
  const [page, setPage] = useState(0),
    [more, setMore] = useState(false)
  const [revision, refresh] = useState(0)
  const [pending, setPending] = useState(false)
  const [confirm, setConfirm] = useState("")
  const [notice, setNotice] = useState("")
  const [loading, setLoading] = useState(false)
  const endpoint = "/api/studio/motion-community"
  useEffect(() => {
    if (!community) return
    const controller = new AbortController()
    setLoading(true)
    const timeout = setTimeout(async () => {
      try {
        const r = await fetch(
          endpoint + "?" + new URLSearchParams({ creator, filter, q, page: String(page) }),
          { signal: controller.signal, cache: "no-store" },
        )
        if (r.status === 401) {
          setNotice("Sign in to browse community presets.")
          setFeed([])
          setMore(false)
          return
        }
        if (!r.ok) throw Error()
        const data = await r.json()
        if (controller.signal.aborted) return
        if (!data.items.length && page > 0) {
          setPage(page - 1)
          return
        }
        setProfile(data.profile)
        setFeed(data.items)
        setMore(data.more)
      } catch {
        if (!controller.signal.aborted) {
          setNotice("Could not load presets. Try Refresh.")
          setFeed([])
          setMore(false)
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 180)
    return () => {
      clearTimeout(timeout)
      controller.abort()
    }
  }, [community, creator, filter, q, page, revision])
  async function send(action: string, id: string, active?: boolean) {
    if (pending) return
    setPending(true)
    setNotice("")
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, id, active }),
      })
      if (!response.ok) {
        setNotice(
          response.status === 401
            ? "Sign in to continue."
            : response.status === 413
              ? "This preset exceeds 300 KB."
              : response.status === 404
                ? "Preset unavailable. Refresh and try again."
                : "Could not save this change. Try again.",
        )
        return
      }
      setConfirm("")
      if (action === "publish") {
        choose("Community")
        reset()
        navigate("Mine")
        setPage(0)
        setNotice("Published to Community.")
      }
      if (action === "unpublish") {
        discuss(null)
        setNotice("Removed from Community.")
      }
      refresh((n) => n + 1)
    } catch {
      setNotice("Connection failed. Try again.")
    } finally {
      setPending(false)
    }
  }
  function renderPost(post: CommunityPost) {
    const p = post.preset
    return (
      <div key={post.id} className="motion-entry community-post">
        {"config" in p ? (
          <SplitCard p={p} drag={drag} />
        ) : (
          <Card effect={{ ...p, category: p.keys.length + " keys", art: "Motion" }} drag={drag} />
        )}
        <small>
          <button className="motion-author" onClick={() => navigate(filter, post.creator)}>
            {post.author}
          </button>
          {p.category ? " · " + p.category : ""}
        </small>
        <div>
          <button
            disabled={pending}
            aria-label={(post.liked ? "Unlike " : "Like ") + p.name}
            aria-pressed={post.liked}
            onClick={() => send("likes", post.id, !post.liked)}
          >
            <Heart />
            {post.likes}
          </button>
          <button
            disabled={pending}
            aria-label={(post.favorite ? "Remove favorite " : "Favorite ") + p.name}
            aria-pressed={post.favorite}
            onClick={() => send("favorites", post.id, !post.favorite)}
          >
            <Bookmark />
            {post.favorite ? "Saved" : "Save"}
          </button>
        </div>
        <button onClick={() => discuss(post)}>Comments · {post.commentCount}</button>
        {post.mine &&
          (confirm === post.id ? (
            <div>
              <button disabled={pending} onClick={() => send("unpublish", post.id)}>
                Remove
              </button>
              <button onClick={() => setConfirm("")}>Cancel</button>
            </div>
          ) : (
            <button onClick={() => setConfirm(post.id)}>Unpublish</button>
          ))}
      </div>
    )
  }
  function renderCustom(p: Entry) {
    const id = p.customId
    return (
      <div key={id} className="motion-entry">
        {"config" in p ? (
          <SplitCard p={p} drag={drag} remove={() => remove(id)} />
        ) : (
          <Card effect={{ ...p, category: p.keys.length + " keys", art: "Motion" }} drag={drag} />
        )}
        <small>
          {[p.folder || "Unfiled", p.category || ("config" in p ? "Split text" : "Keyframes")].join(
            " / ",
          )}
        </small>
        <div>
          <button onClick={() => edit(editing === id ? "" : id)} aria-expanded={editing === id}>
            Organize
          </button>
          <button onClick={() => download([p])}>Export</button>
        </div>
        {library.demo ? (
          <small>Open a signed-in site to publish.</small>
        ) : confirm === id ? (
          <aside className="motion-confirm">
            Share this preset, title, category and display name with all members? Publishing again
            updates the public copy.
            <div>
              <button disabled={pending || !!library.status} onClick={() => send("publish", id)}>
                Confirm publish
              </button>
              <button onClick={() => setConfirm("")}>Cancel</button>
            </div>
          </aside>
        ) : (
          <button
            disabled={pending || !!library.status}
            onClick={() => {
              setConfirm(id)
              setNotice("")
            }}
          >
            Publish
          </button>
        )}
        {editing === id && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const fields = new FormData(e.currentTarget)
              const get = (key: string) => String(fields.get(key)).trim()
              if (
                save(
                  custom.map((item) =>
                    item === p
                      ? {
                          ...p,
                          name: get("name"),
                          folder: get("folder"),
                          category: get("category"),
                        }
                      : item,
                  ),
                )
              )
                reset()
            }}
          >
            <input
              required
              name="name"
              aria-label="Preset name"
              maxLength={120}
              defaultValue={p.name}
            />
            <input
              name="folder"
              list="motion-folders"
              aria-label="Folder"
              placeholder="New or existing folder"
              maxLength={120}
              defaultValue={p.folder}
            />
            <input
              name="category"
              list="motion-tags"
              aria-label="Category"
              placeholder="New or existing category"
              maxLength={120}
              defaultValue={p.category}
            />
            <button type="submit" className="seq-accent">
              Save
            </button>
            <button type="button" onClick={() => remove(id)}>
              Delete
            </button>
          </form>
        )}
      </div>
    )
  }
  return (
    <section className="fx-store">
      <div className="seq-row">
        <strong>Motion Store</strong>
        <small>
          {community ? "Community" : items.length + splits.length + visible.length + " presets"}
        </small>
        <button aria-label="Close store" onClick={close}>
          <X />
        </button>
      </div>
      <label>
        <Search />
        <input
          placeholder="Search motion…"
          value={q}
          onChange={(e) => {
            search(e.target.value)
            setPage(0)
            setNotice("")
          }}
        />
      </label>
      <div>
        {[
          "All",
          "Installed",
          "Custom",
          "Community",
          "Split Text",
          text,
          scroll,
          depth,
          enter,
          out,
        ].map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => {
              discuss(null)
              choose(c)
              setConfirm("")
              setNotice("")
              setPage(0)
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <datalist id="motion-folders">{options("folder")}</datalist>
      <datalist id="motion-tags">{options("category")}</datalist>
      {category === "Installed" && (
        <a href="/dashboard/marketplace" target="_blank" rel="noopener">
          Browse Marketplace ↗
        </a>
      )}
      {community && (
        <div>
          {["Latest", "Trending", "Following", "Favorites", "Mine"].map((f) => (
            <button
              key={f}
              aria-pressed={!creator && filter === f}
              onClick={() => {
                navigate(f)
              }}
            >
              {f}
            </button>
          ))}
          <button
            onClick={() => {
              setNotice("")
              refresh((n) => n + 1)
            }}
          >
            Refresh
          </button>
        </div>
      )}
      {community && creator && (
        <aside ref={profilePanel} className="motion-profile">
          <button onClick={() => navigate(filter)}>← {filter}</button>
          {profile ? (
            <>
              <strong>{profile.author}</strong>
              <span>
                {profile.total} {profile.total === 1 ? "preset" : "presets"} · {profile.followers}{" "}
                {profile.followers === 1 ? "follower" : "followers"}
              </span>
              {!profile.mine && (
                <button
                  disabled={pending || loading}
                  className="seq-accent"
                  aria-pressed={profile.following}
                  onClick={() => send("follow", profile.creator, !profile.following)}
                >
                  {profile.following ? "Unfollow" : "Follow"}
                </button>
              )}
            </>
          ) : (
            !loading && "Profile unavailable"
          )}
        </aside>
      )}
      {community && !creator && filter === "Trending" && (
        <small>Ranked by likes, unique commenters and recency.</small>
      )}
      {community && thread && (
        <MotionComments
          key={thread.id}
          id={thread.id}
          title={thread.preset.name}
          close={() => discuss(null)}
          changed={() => refresh((n) => n + 1)}
        />
      )}
      {notice && <p role="status">{notice}</p>}
      {filters && (
        <>
          <small>{library.demo ? "Demo · This browser" : "Personal library · All sites"}</small>
          <div className="motion-filters">
            <select
              aria-label="Filter folders"
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
            >
              <option value="">All folders</option>
              {options("folder")}
            </select>
            <select
              aria-label="Filter categories"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
            >
              <option value="">All categories</option>
              {options("category")}
            </select>
          </div>
          <div>
            <input
              hidden
              ref={file}
              type="file"
              accept=".json,application/json"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                e.target.value = ""
                if (!f) return
                try {
                  if (f.size > 4000000) throw Error()
                  const entries = unpack(await f.text())
                  if (save([...entries, ...custom])) {
                    reset()
                    notify("Imported " + entries.length)
                  } else notify("Could not import. Retry after sync.")
                } catch {
                  notify("Choose a valid Motion JSON file up to 4 MB.")
                }
              }}
            />
            <button onClick={() => file.current?.click()}>Import JSON</button>
            <button disabled={!visible.length} onClick={() => download(visible)}>
              Export · {visible.length}
            </button>
            <button onClick={reset}>Reset filters</button>
          </div>
          {note && <small role="status">{note}</small>}
        </>
      )}
      {library.status && (
        <div>
          {library.status}
          {!library.status.includes("…") && <button onClick={library.reload}>Reload</button>}
        </div>
      )}
      <p>
        Hover to preview. Drag to a layer or section.{" "}
        {scrolling ? "Scroll controls playback." : "Choose Scroll for scroll-linked playback."}
      </p>
      <article>
        {community && feed.map(renderPost)}
        {visible.map(renderCustom)}
        {splits.map((p) => (
          <SplitCard key={p.name} p={p} drag={drag} remove={() => {}} />
        ))}
        {items.map((p) => (
          <Card key={p.name} effect={p} drag={drag} />
        ))}
      </article>
      {community && loading && <small role="status">Loading community…</small>}
      {community && (page > 0 || more) && (
        <div>
          <button disabled={!page || loading} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          Page {page + 1}
          <button disabled={!more || loading} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
      {community && !loading && !feed.length && !notice && (
        <p>
          {q
            ? "No matching presets."
            : filter === "Following"
              ? "Open a creator’s profile and follow them to see their presets here."
              : filter === "Favorites"
                ? "Bookmark presets to find them here."
                : "Publish a preset from Custom to share it here."}
        </p>
      )}
      {!community && !items.length && !splits.length && !visible.length && (
        <p>
          {category === "Custom" && !custom.length
            ? "Select a text layer and use Save preset in Split Text."
            : "No matches. Try another category."}
        </p>
      )}
    </section>
  )
}
