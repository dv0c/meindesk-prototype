import { isTrackingGoal, trackingLabel } from "@/lib/analytics/tracking"
import { useEffect, useState } from "react"
import { format } from "date-fns"
import { Plus, ListFilter, FlaskConical, X } from "lucide-react"
import { readBook, changeStudy, studyResults } from "./studyActions"
import {
  goals,
  revise,
  measure,
  type LayerChoice,
  type Study,
  type StudyBook,
  type Command,
  type Results,
} from "@/lib/analytics/experiments"
import type { Period } from "./AnalyticsControls"
import "./study-panel.css"

const localKey = "prototype:try:analytics:v1"
const rate = (a: number, b: number) => (b ? ((a / b) * 100).toFixed(1) + "%" : "—")
const label = (s: string) =>
  isTrackingGoal(s) ? trackingLabel(s) : s.startsWith("/") ? s : s.replaceAll("_", " ")
export function useStudies(
  siteId: string,
  pages: string[],
  id: string,
  select: (id: string) => void,
  period: Period,
  revision: number,
  search: string,
  tracking?: string[],
  layers?: LayerChoice[],
  layerTest?: string,
) {
  const initial = layers?.find((l) => l.token === layerTest)
  const demo = siteId === "try"
  const [book, setBook] = useState<StudyBook>(),
    [draft, edit] = useState<Study | undefined>(() =>
      initial
        ? {
            kind: "test",
            name: initial.name.slice(0, 65) + " A/B · " + initial.token.slice(-5),
            id: "",
            version: 0,
            windows: [],
            state: "draft",
            steps: [initial.path, initial.token, initial.goal],
            split: 50,
          }
        : undefined,
    ),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [result, setResult] = useState<Results>()
  const study = book?.items.find((s) => s.id === id)
  const published = new Set(book?.publishedGoals || [])
  const available = new Set(tracking ?? book?.draftGoals ?? [])
  const ids = Array.from(
    new Set([...published, ...available, ...(draft?.steps || []).filter(isTrackingGoal)]),
  ).sort()
  const paths = Array.from(new Set([...(book?.pages || []), ...pages]))
  const from = format(period.from, "yyyy-MM-dd"),
    to = format(period.to, "yyyy-MM-dd")
  useEffect(() => {
    let active = true
    async function load() {
      try {
        const b = demo
          ? { items: JSON.parse(localStorage.getItem(localKey) || "[]"), owner: true, pages: [] }
          : await readBook(siteId)
        if (active) {
          setBook(b)
          fail("")
        }
      } catch {
        if (active) fail("Could not load reports. Refresh to retry.")
      }
    }
    void load()
    window.addEventListener("focus", load)
    return () => {
      active = false
      window.removeEventListener("focus", load)
    }
  }, [siteId, revision, demo])
  useEffect(() => {
    let active = true
    setResult(undefined)
    if (study && !draft) {
      if (demo) setResult(measure(study, []))
      else
        studyResults(siteId, study.id, from, to)
          .then((r) => {
            if (active) setResult(r)
          })
          .catch(() => {
            if (active) fail("Could not load results. Refresh to retry.")
          })
    }
    return () => {
      active = false
    }
  }, [study, draft, siteId, from, to, demo, revision])
  function open(next: string) {
    if (!busy) {
      edit(undefined)
      fail("")
      select(next)
    }
  }
  function create(kind: Study["kind"]) {
    const a = paths[0] || "/"
    edit({
      kind,
      name: "",
      id: "",
      version: 0,
      windows: [],
      state: "draft",
      steps: kind === "test" ? [a, paths[1] || "", "form_submit"] : [a, "form_submit"],
      split: 50,
    })
    fail("")
    select("new")
  }
  async function run(cmd: Command, s: Study) {
    if (busy) return
    if (cmd === "delete" && !confirm("Delete this report? Any winning variant will stop serving."))
      return
    if (
      ["stop", "A", "B"].includes(cmd) &&
      !confirm(
        "End the test and serve " + (cmd === "B" ? "B" : "the original page") + " to all visitors?",
      )
    )
      return
    wait(true)
    fail("")
    try {
      const b = demo
        ? {
            items: revise(book!.items, cmd, s, paths, Date.now(), crypto.randomUUID()),
            owner: true,
            pages: [],
          }
        : await changeStudy(siteId, cmd, s)
      if ("error" in b) {
        fail(b.error || "Could not save.")
        return
      }
      if (demo) localStorage.setItem(localKey, JSON.stringify(b.items))
      setBook({ ...book, ...b })
      edit(undefined)
      select(cmd === "delete" ? "" : b.items[0].id)
    } catch (e) {
      fail(demo ? (e as Error).message : "Could not save. Refresh and retry.")
    } finally {
      wait(false)
    }
  }
  function section(kind: Study["kind"]) {
    const title = kind === "test" ? "A/B tests" : "Funnels"
    return (
      <>
        <h4 className="study-heading">
          {title}
          {book?.owner && (
            <button
              aria-label={kind === "test" ? "New A/B test" : "New funnel"}
              disabled={busy}
              onClick={() => create(kind)}
            >
              <Plus />
            </button>
          )}
        </h4>
        {book?.items
          .filter((s) => s.kind === kind && s.name.toLowerCase().includes(search.toLowerCase()))
          .map((s) => (
            <button key={s.id} aria-pressed={id === s.id} onClick={() => open(s.id)}>
              {kind === "test" ? <FlaskConical /> : <ListFilter />}
              <span className="study-name">{s.name}</span>
              {kind === "test" && <small>{s.state}</small>}
            </button>
          ))}
      </>
    )
  }
  const choices = layers ?? book?.layers ?? []
  const current = draft || study
  const test = current?.kind === "test"
  const layerMode = test && current?.steps[1]?.startsWith("layer:")
  const selectedLayer = choices.find(
    (l) => l.token === current?.steps[1] && l.path === current.steps[0],
  )
  const action = (cmd: Command, text: string, primary = false) => (
    <button
      disabled={busy}
      className={primary ? "pp-primary" : ""}
      onClick={() => run(cmd, current!)}
    >
      {text}
    </button>
  )
  const panel = (
    <article className="study-panel">
      {error && <p role="alert">{error}</p>}
      {draft ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void run(draft.id ? "edit" : "create", draft)
          }}
        >
          <h2>
            {draft.id ? "Edit" : "New"} {test ? "A/B test" : "funnel"}
          </h2>
          <section>
            <label>
              Name
              <input
                autoFocus
                required
                maxLength={80}
                placeholder={test ? "Landing page test" : "Contact funnel"}
                value={draft.name}
                onChange={(e) => edit({ ...draft, name: e.target.value })}
              />
            </label>
            {test && (choices.length > 0 || layerMode) && (
              <label>
                Compare
                <select
                  value={layerMode ? draft.steps[1] : ""}
                  onChange={(e) => {
                    const l = choices.find((l) => l.token === e.target.value)
                    edit({
                      ...draft,
                      steps: l ? [l.path, l.token, l.goal] : [draft.steps[0], "", draft.steps[2]],
                    })
                  }}
                >
                  <option value="">Two pages</option>
                  {layerMode && !selectedLayer && (
                    <option value={draft.steps[1]}>Unavailable layer</option>
                  )}
                  <optgroup label="Same-page variants">
                    {choices.map((l) => (
                      <option key={l.token} value={l.token}>
                        {l.path} · {l.name} · {l.token.slice(-5)}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
            )}
            {draft.steps.map((v, i) =>
              layerMode && i < 2 ? null : (
                <div className="pp-row" key={i}>
                  <label>
                    {test
                      ? ["A · Original page", "B · Variant page", "Conversion goal"][i]
                      : "Step " + (i + 1)}
                    <select
                      required
                      value={v}
                      onChange={(e) =>
                        edit({
                          ...draft,
                          steps: draft.steps.map((x, j) => (i === j ? e.target.value : x)),
                        })
                      }
                    >
                      <option value="" disabled>
                        Choose page
                      </option>
                      <optgroup label="Pages">
                        {Array.from(
                          new Set([...paths, ...draft.steps.filter((x) => x.startsWith("/"))]),
                        ).map((path) => (
                          <option key={path} value={path}>
                            {path}
                          </option>
                        ))}
                      </optgroup>
                      {(!test || i === 2) && (
                        <>
                          <optgroup label="Tracking IDs">
                            {!ids.length && (
                              <option disabled value="">
                                Set an ID on a button or form
                              </option>
                            )}
                            {ids.map((x) => (
                              <option key={x} value={x}>
                                {trackingLabel(x)}
                                {published.has(x)
                                  ? ""
                                  : available.has(x)
                                    ? " · Draft"
                                    : " · Missing"}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Events">
                            {goals.map((x) => (
                              <option key={x} value={x}>
                                {label(x)}
                              </option>
                            ))}
                          </optgroup>
                        </>
                      )}
                    </select>
                  </label>
                  {!test && draft.steps.length > 2 && (
                    <button
                      type="button"
                      aria-label="Remove step"
                      onClick={() =>
                        edit({ ...draft, steps: draft.steps.filter((_, j) => i !== j) })
                      }
                    >
                      <X />
                    </button>
                  )}
                </div>
              ),
            )}
            {draft.steps.some((s) => isTrackingGoal(s) && !published.has(s)) && (
              <p>Publish the selected Tracking IDs to collect live conversions.</p>
            )}
            {!test && draft.steps.length < 10 && (
              <button type="button" onClick={() => edit({ ...draft, steps: [...draft.steps, ""] })}>
                + Add step
              </button>
            )}
            {test && (
              <label>
                Traffic split · A {draft.split}% / B {100 - draft.split}%
                <input
                  type="range"
                  min={1}
                  max={99}
                  value={draft.split}
                  onChange={(e) => edit({ ...draft, split: +e.target.value })}
                />
              </label>
            )}
          </section>
          <p>
            {test
              ? layerMode
                ? "Publish the page with both variants. Use the same Tracking ID in A and B to compare conversions."
                : "Visitors stay on the original URL. Publish both pages before starting the test."
              : "Each visitor counts once per step, in order, within the selected dates."}
          </p>
          <div className="study-actions">
            <button type="button" onClick={() => open(draft.id)}>
              Cancel
            </button>
            <button disabled={busy} className="pp-primary">
              {draft.id ? "Save" : test ? "Save draft" : "Create funnel"}
            </button>
          </div>
        </form>
      ) : study ? (
        <>
          <h2>
            {study.name}
            <small>
              {test ? (study.winner ? "Winner " + study.winner : study.state) : "Funnel"}
            </small>
          </h2>
          {test && (
            <p>
              {layerMode && (
                <>
                  {study.steps[0]} · {selectedLayer?.name || "Layer"} · {study.steps[1].slice(-5)}
                  <br />
                </>
              )}
              Goal · {label(study.steps[2])} · Unique visitors after exposure · {study.split}/
              {100 - study.split} split
            </p>
          )}
          {result ? (
            test ? (
              <section>
                {(["A", "B"] as const).map((arm, i) => {
                  const v = result.variants[arm]
                  return (
                    <div key={arm} className="study-step">
                      <div className="pp-row">
                        <strong>
                          {arm} ·{" "}
                          {layerMode
                            ? (selectedLayer?.name || study.steps[0]) +
                              (i ? " · Variant" : " · Original")
                            : study.steps[i]}
                        </strong>
                        <span>
                          {v.visitors} visitors · {v.conversions} conversions ·{" "}
                          {rate(v.conversions, v.visitors)}
                        </span>
                      </div>
                      <progress value={v.conversions} max={v.visitors || 1} />
                    </div>
                  )
                })}
              </section>
            ) : (
              <>
                <p>
                  Overall conversion ·{" "}
                  {rate(result.counts[result.counts.length - 1], result.counts[0])}
                </p>
                <section>
                  {study.steps.map((step, i) => (
                    <div className="study-step" key={i}>
                      <div className="pp-row">
                        <strong>
                          {i + 1} · {label(step)}
                        </strong>
                        <span>
                          {result.counts[i]} visitors{" "}
                          {i > 0 &&
                            " · " +
                              rate(result.counts[i - 1] - result.counts[i], result.counts[i - 1]) +
                              " drop-off"}
                        </span>
                      </div>
                      <progress max={result.counts[0] || 1} value={result.counts[i]} />
                    </div>
                  ))}
                </section>
              </>
            )
          ) : (
            !error && <p>Loading results…</p>
          )}
          {book?.owner && (
            <div className="study-actions">
              {study.state === "draft" && (
                <button disabled={busy} onClick={() => edit(study)}>
                  Edit
                </button>
              )}
              {study.state !== "running" && action("delete", "Delete")}
              {test && !demo && study.state !== "ended" && (
                <>
                  {study.state !== "draft" && (
                    <>
                      {action("stop", "End test")}
                      {action("A", "Choose A")}
                      {action("B", "Choose B")}
                    </>
                  )}
                  {study.state === "running"
                    ? action("pause", "Pause")
                    : action("start", study.state === "paused" ? "Resume" : "Start test", true)}
                </>
              )}
            </div>
          )}
          {test && demo && (
            <p>Local draft · Live traffic splitting requires a published dashboard project.</p>
          )}
        </>
      ) : (
        !error && <p>{book ? "Report no longer available." : "Loading…"}</p>
      )}
    </article>
  )
  return { section, panel, open, error, book }
}
