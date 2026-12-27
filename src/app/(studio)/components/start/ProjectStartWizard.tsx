"use client"

import { useCallback, useEffect, useMemo, useState, useTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Check, Mail, Phone } from "lucide-react"
import {
  STUDIO_CONTENT,
  WIZARD_FLOW,
  OPTIONAL_WIZARD_STEPS,
  type StudioLang,
  type WizardStepKey,
} from "../../data/studio-content"
import { getStudioLocation } from "../../data/studio-locations"
import { StudioLogo } from "../StudioLogo"
import { suppressStudioIntro } from "../StudioIntro"
import { WizardFooter } from "./WizardFooter"

const STORAGE_KEY = "meindesk-studio-start-v2"
const SCROLL_PB = "pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))]"
const VALID_BUDGETS = new Set([
  "under-150",
  "150-450",
  "450-900",
  "900-1000",
  "1000+",
  "unsure",
])

export interface WizardState {
  type: string
  industry: string
  features: string[]
  pages: string
  assets: string[]
  domain: string
  timeline: string
  budget: string
  name: string
  phone: string
  email: string
  company: string
  preferredContact: string
  message: string
  demo: string
  packageId: string
  lang: StudioLang
}

const DEFAULT_STATE: WizardState = {
  type: "",
  industry: "",
  features: [],
  pages: "4-7",
  assets: [],
  domain: "",
  timeline: "2-4w",
  budget: "450-900",
  name: "",
  phone: "",
  email: "",
  company: "",
  preferredContact: "either",
  message: "",
  demo: "",
  packageId: "",
  lang: "el",
}

function parseHash(hash: string): WizardStepKey | null {
  const raw = hash.replace(/^#/, "")
  return (WIZARD_FLOW as readonly string[]).includes(raw)
    ? (raw as WizardStepKey)
    : null
}

function CompactChoice({
  selected,
  onClick,
  image,
  title,
  description,
}: {
  selected: boolean
  onClick: () => void
  image?: string
  title: string
  description?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex w-full items-center gap-3.5 rounded-2xl border px-3.5 py-3.5 text-left transition-all cursor-pointer ${
        selected
          ? "border-[#EA580C] bg-gradient-to-br from-[#FFF1E8] to-white shadow-[0_10px_28px_rgba(234,88,12,0.12)] ring-2 ring-[#EA580C]/15"
          : "border-[#E5E3DC]/90 bg-white/90 shadow-[0_1px_0_rgba(18,18,17,0.03)] hover:border-[#C6C3B8] hover:shadow-[0_8px_24px_rgba(18,18,17,0.05)]"
      }`}
    >
      {image ? (
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F6F5F1] ring-1 ring-black/5">
          <Image src={image} alt="" fill className="object-cover" unoptimized />
        </div>
      ) : null}
      <div className="min-w-0 flex-1 pr-7">
        <div className="text-[14.5px] font-semibold tracking-tight text-[#121211]">{title}</div>
        {description ? (
          <div className="mt-0.5 text-[12.5px] leading-snug text-[#6B6860] line-clamp-2">
            {description}
          </div>
        ) : null}
      </div>
      <span
        className={`absolute right-3.5 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
          selected ? "border-[#EA580C] bg-[#EA580C] text-white" : "border-[#D4D1C7] bg-white"
        }`}
      >
        {selected ? <Check className="w-3 h-3" /> : null}
      </span>
    </button>
  )
}

function SegmentedControl({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#E5E3DC]/90 bg-[#F3F1EB]/90 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
      {options.map((o) => {
        const active = value === o.value
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`rounded-xl px-3.5 py-2.5 text-[13px] font-medium cursor-pointer transition-all ${
              active
                ? "bg-white text-[#121211] border border-[#DFDDD5] shadow-sm"
                : "text-[#6B6860] hover:text-[#121211] border border-transparent"
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function ProjectStartWizard() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const reduce = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  const [lang, setLang] = useState<StudioLang>("el")
  const [currentKey, setCurrentKey] = useState<WizardStepKey>("type")
  const [state, setState] = useState<WizardState>(DEFAULT_STATE)
  const [referenceId, setReferenceId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [advancing, setAdvancing] = useState(false)

  const copy = STUDIO_CONTENT[lang]
  const flow = WIZARD_FLOW
  const currentIndex = flow.indexOf(currentKey)

  useEffect(() => {
    suppressStudioIntro()
    setMounted(true)
    let initial = { ...DEFAULT_STATE }
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) initial = { ...initial, ...JSON.parse(raw) }
    } catch {
      /* ignore */
    }

    const demo = searchParams.get("demo")
    const service = searchParams.get("service")
    const pkg = searchParams.get("package")
    const location = searchParams.get("location")
    if (demo) {
      initial.demo = demo
      initial.type = initial.type || "demo"
      initial.industry = initial.industry || demo
    }
    if (service) initial.type = service
    if (pkg) initial.packageId = pkg
    if (location && !initial.message) {
      const loc = getStudioLocation(location)
      initial.message = loc
        ? `Περιοχή ενδιαφέροντος: ${loc.name} (${loc.prefecture})`
        : `Περιοχή ενδιαφέροντος: ${location}`
    }
    if (!VALID_BUDGETS.has(initial.budget)) initial.budget = DEFAULT_STATE.budget

    setState(initial)
    setLang(initial.lang || "el")

    const fromHash = parseHash(window.location.hash)
    if (fromHash) setCurrentKey(fromHash)
  }, [searchParams])

  useEffect(() => {
    if (!mounted) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, lang }))
    } catch {
      /* ignore */
    }
  }, [state, lang, mounted])

  useEffect(() => {
    if (!mounted) return
    const onHash = () => {
      const key = parseHash(window.location.hash)
      if (key) setCurrentKey(key)
    }
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [mounted])

  const goTo = useCallback((key: WizardStepKey) => {
    setCurrentKey(key)
    window.history.replaceState(null, "", `#${key}`)
  }, [])

  const canProceed = useMemo(() => {
    switch (currentKey) {
      case "type":
        return !!state.type
      case "industry":
        return !!state.industry
      case "features":
        return true
      case "scope":
        return !!state.pages
      case "timeline":
        return !!state.timeline && !!state.budget
      case "contact":
        return (
          state.name.trim().length >= 2 &&
          state.phone.trim().length >= 6 &&
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email)
        )
      case "review":
        return true
      default:
        return false
    }
  }, [currentKey, state])

  const handleNext = () => {
    if (currentKey === "review") {
      submit()
      return
    }
    const next = flow[currentIndex + 1]
    if (!next) return
    setAdvancing(true)
    setTimeout(() => {
      goTo(next)
      setAdvancing(false)
    }, 180)
  }

  const handleBack = () => {
    const prev = flow[currentIndex - 1]
    if (!prev) return
    goTo(prev)
  }

  const handleSkip = () => {
    const next = flow[currentIndex + 1]
    if (next) goTo(next)
  }

  const submit = () => {
    setError(null)
    startTransition(async () => {
      try {
        const res = await fetch("/api/studio/inquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: state.name,
            email: state.email,
            phone: state.phone,
            company: state.company,
            interest: state.type,
            industry: state.industry,
            features: state.features,
            pages: state.pages,
            assets: state.assets,
            domain: state.domain,
            timeline: state.timeline,
            budget: state.budget,
            preferredContact: state.preferredContact,
            demo: state.demo,
            packageId: state.packageId,
            selectedItem: [
              state.type,
              state.industry,
              state.demo ? `demo:${state.demo}` : null,
              state.packageId ? `package:${state.packageId}` : null,
            ]
              .filter(Boolean)
              .join(" · "),
            message:
              state.message ||
              `Brief via /start — type:${state.type}, industry:${state.industry}, pages:${state.pages}, timeline:${state.timeline}`,
            website: "",
            source: "start",
          }),
        })
        const data = await res.json()
        if (!res.ok) {
          setError(data.error || "Error")
          return
        }
        setReferenceId(data.referenceId || "MD-OK")
        localStorage.removeItem(STORAGE_KEY)
      } catch {
        setError(
          lang === "el"
            ? "Σφάλμα δικτύου. Καλέστε +30 698 687 1900 ή στείλτε email στο hello@meindesk.gr."
            : "Network error. Call +30 698 687 1900 or email hello@meindesk.gr."
        )
      }
    })
  }

  const briefRows = useMemo(() => {
    const rows: { label: string; value: string }[] = []
    if (state.type) {
      rows.push({
        label: copy.wizard.steps.type.title,
        value: copy.wizard.types.find((t) => t.id === state.type)?.title || state.type,
      })
    }
    if (state.industry) {
      rows.push({
        label: copy.wizard.steps.industry.title,
        value:
          copy.wizard.industries.find((t) => t.id === state.industry)?.title || state.industry,
      })
    }
    if (state.features.length) {
      rows.push({
        label: copy.wizard.steps.features.title,
        value: state.features
          .map((id) => copy.wizard.features.find((f) => f.id === id)?.label || id)
          .join(", "),
      })
    }
    if (state.pages) {
      rows.push({
        label: copy.wizard.pagesLabel,
        value:
          copy.wizard.pagesOptions.find((p) => p.value === state.pages)?.label || state.pages,
      })
    }
    if (state.timeline) {
      rows.push({
        label: copy.wizard.timelineLabel,
        value:
          copy.wizard.timelineOptions.find((t) => t.value === state.timeline)?.label ||
          state.timeline,
      })
    }
    if (state.budget) {
      rows.push({
        label: copy.wizard.budgetLabel,
        value:
          copy.wizard.budgetOptions.find((b) => b.value === state.budget)?.label ||
          (VALID_BUDGETS.has(state.budget) ? state.budget : "—"),
      })
    }
    if (state.demo) {
      rows.push({ label: "Demo", value: state.demo })
    }
    return rows
  }, [state, copy])

  const stepLabel = copy.wizard.stepOfLabel
    .replace("{current}", String(currentIndex + 1))
    .replace("{total}", String(flow.length))

  const stepTitle = copy.wizard.steps[currentKey]

  const stepBody = (() => {
    switch (currentKey) {
      case "type":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {copy.wizard.types.map((t) => (
              <CompactChoice
                key={t.id}
                selected={state.type === t.id}
                onClick={() => setState((s) => ({ ...s, type: t.id }))}
                image={t.image}
                title={t.title}
                description={t.description}
              />
            ))}
          </div>
        )
      case "industry":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {copy.wizard.industries.map((ind) => (
              <CompactChoice
                key={ind.id}
                selected={state.industry === ind.id}
                onClick={() => setState((s) => ({ ...s, industry: ind.id }))}
                image={ind.image}
                title={ind.title}
              />
            ))}
          </div>
        )
      case "features":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {copy.wizard.features.map((f) => {
              const on = state.features.includes(f.id)
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      features: on
                        ? s.features.filter((x) => x !== f.id)
                        : [...s.features, f.id],
                    }))
                  }
                  className={`flex items-center justify-between gap-3 rounded-[10px] border px-4 py-3.5 text-left text-[13.5px] font-medium cursor-pointer transition-colors ${
                    on
                      ? "border-[#EA580C] bg-[#FFF1E8] text-[#C2410C]"
                      : "border-[#D4D1C7] bg-white text-[#53514B] hover:border-[#121211]"
                  }`}
                >
                  <span>{f.label}</span>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-[4px] border ${
                      on ? "border-[#EA580C] bg-[#EA580C] text-white" : "border-[#D4D1C7]"
                    }`}
                  >
                    {on ? <Check className="w-3 h-3" /> : null}
                  </span>
                </button>
              )
            })}
          </div>
        )
      case "scope":
        return (
          <div className="space-y-8 max-w-2xl">
            <div>
              <div className="text-[14px] font-medium mb-3">{copy.wizard.pagesLabel}</div>
              <SegmentedControl
                options={copy.wizard.pagesOptions}
                value={state.pages}
                onChange={(pages) => setState((s) => ({ ...s, pages }))}
              />
            </div>
            <div>
              <div className="text-[14px] font-medium mb-3">{copy.wizard.assetsLabel}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {copy.wizard.assetsOptions.map((a) => {
                  const on = state.assets.includes(a.id)
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() =>
                        setState((s) => ({
                          ...s,
                          assets: on
                            ? s.assets.filter((x) => x !== a.id)
                            : [...s.assets, a.id],
                        }))
                      }
                      className={`flex items-center justify-between rounded-[10px] border px-4 py-3 text-[13.5px] font-medium cursor-pointer ${
                        on
                          ? "border-[#EA580C] bg-[#FFF1E8] text-[#C2410C]"
                          : "border-[#D4D1C7] bg-white"
                      }`}
                    >
                      {a.label}
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-[4px] border ${
                          on ? "border-[#EA580C] bg-[#EA580C] text-white" : "border-[#D4D1C7]"
                        }`}
                      >
                        {on ? <Check className="w-3 h-3" /> : null}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <label className="block text-[14px] font-medium mb-2">{copy.wizard.domainLabel}</label>
              <input
                className="studio-input"
                value={state.domain}
                onChange={(e) => setState((s) => ({ ...s, domain: e.target.value }))}
                placeholder={copy.wizard.domainPlaceholder}
              />
            </div>
          </div>
        )
      case "timeline":
        return (
          <div className="space-y-8 max-w-2xl">
            <div>
              <div className="text-[14px] font-medium mb-3">{copy.wizard.timelineLabel}</div>
              <SegmentedControl
                options={copy.wizard.timelineOptions}
                value={state.timeline}
                onChange={(timeline) => setState((s) => ({ ...s, timeline }))}
              />
            </div>
            <div>
              <div className="text-[14px] font-medium mb-3">{copy.wizard.budgetLabel}</div>
              <SegmentedControl
                options={copy.wizard.budgetOptions}
                value={state.budget}
                onChange={(budget) => setState((s) => ({ ...s, budget }))}
              />
            </div>
          </div>
        )
      case "contact":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
            <div>
              <label className="block text-[13px] font-medium mb-1.5">{copy.wizard.nameLabel}</label>
              <input
                className="studio-input"
                value={state.name}
                onChange={(e) => setState((s) => ({ ...s, name: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1.5">{copy.wizard.phoneLabel}</label>
              <input
                className="studio-input"
                value={state.phone}
                onChange={(e) => setState((s) => ({ ...s, phone: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1.5">{copy.wizard.emailLabel}</label>
              <input
                type="email"
                className="studio-input"
                value={state.email}
                onChange={(e) => setState((s) => ({ ...s, email: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium mb-1.5">{copy.wizard.companyLabel}</label>
              <input
                className="studio-input"
                value={state.company}
                onChange={(e) => setState((s) => ({ ...s, company: e.target.value }))}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[13px] font-medium mb-1.5">
                {copy.wizard.preferredContactLabel}
              </label>
              <SegmentedControl
                options={copy.wizard.preferredOptions}
                value={state.preferredContact}
                onChange={(preferredContact) => setState((s) => ({ ...s, preferredContact }))}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[13px] font-medium mb-1.5">{copy.wizard.messageLabel}</label>
              <textarea
                className="studio-input resize-y"
                rows={4}
                value={state.message}
                onChange={(e) => setState((s) => ({ ...s, message: e.target.value }))}
                placeholder={copy.wizard.messagePlaceholder}
              />
            </div>
          </div>
        )
      case "review": {
        const rows: { key: WizardStepKey; label: string; value: string }[] = [
          {
            key: "type",
            label: copy.wizard.steps.type.title,
            value: copy.wizard.types.find((t) => t.id === state.type)?.title || state.type,
          },
          {
            key: "industry",
            label: copy.wizard.steps.industry.title,
            value:
              copy.wizard.industries.find((t) => t.id === state.industry)?.title ||
              state.industry,
          },
          {
            key: "features",
            label: copy.wizard.steps.features.title,
            value:
              state.features
                .map((id) => copy.wizard.features.find((f) => f.id === id)?.label || id)
                .join(", ") || "—",
          },
          {
            key: "scope",
            label: copy.wizard.steps.scope.title,
            value: `${state.pages}${state.domain ? ` · ${state.domain}` : ""}`,
          },
          {
            key: "timeline",
            label: copy.wizard.steps.timeline.title,
            value: [
              copy.wizard.timelineOptions.find((t) => t.value === state.timeline)?.label ||
                state.timeline ||
                "—",
              copy.wizard.budgetOptions.find((b) => b.value === state.budget)?.label ||
                (VALID_BUDGETS.has(state.budget) ? state.budget : null) ||
                "—",
            ].join(" · "),
          },
          {
            key: "contact",
            label: copy.wizard.steps.contact.title,
            value: `${state.name} · ${state.phone} · ${state.email}`,
          },
        ]
        return (
          <div className="max-w-2xl space-y-3">
            <p className="text-sm leading-relaxed text-[#53514B]">
              {lang === "el"
                ? "Η αποστολή μάς βοηθά να συζητήσουμε την ιδέα σας. Δεν αποτελεί παραγγελία και δεν υπάρχει χρέωση."
                : "This brief helps us discuss your idea. Sending it does not place an order or incur a charge."}
            </p>
            {state.demo ? (
              <div className="rounded-2xl border border-[#EA580C]/35 bg-gradient-to-br from-[#FFF1E8] to-white px-4 py-3.5 text-[13px] shadow-sm">
                Demo: <strong className="tracking-tight">{state.demo}</strong>
              </div>
            ) : null}
            {rows.map((row) => (
              <div
                key={row.key}
                className="flex items-start justify-between gap-4 rounded-2xl border border-[#E5E3DC]/90 bg-white/95 px-4 py-3.5 shadow-[0_1px_0_rgba(18,18,17,0.03)]"
              >
                <div className="min-w-0">
                  <div className="text-[11px] studio-mono uppercase tracking-wider text-[#7D7A72]">
                    {row.label}
                  </div>
                  <div className="mt-1 text-[14.5px] font-medium tracking-tight text-[#121211]">
                    {row.value}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => goTo(row.key)}
                  className="shrink-0 rounded-full border border-[#EA580C]/25 bg-[#FFF1E8]/70 px-2.5 py-1 text-[12px] font-medium text-[#EA580C] transition-colors hover:bg-[#FFF1E8] cursor-pointer"
                >
                  {copy.wizard.reviewEdit}
                </button>
              </div>
            ))}
            {error ? (
              <div className="rounded-2xl bg-[#FCECEB] border border-[#EBC5C2] px-3.5 py-2.5 text-[13px] text-[#8A2620]">
                {error}
              </div>
            ) : null}
          </div>
        )
      }
      default:
        return null
    }
  })()

  if (!mounted) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-white text-sm text-[#717171]">
        Loading…
      </div>
    )
  }

  if (referenceId) {
    return (
      <div className="flex min-h-dvh flex-col bg-[#F6F5F1]">
        <header className="border-b border-[#E5E3DC] bg-white px-4 py-3 sm:px-6">
          <StudioLogo href="/" />
        </header>
        <div className="flex flex-1 items-center justify-center px-4 py-10">
          <div className="w-full max-w-xl rounded-[16px] border border-[#DFDDD5] bg-white p-7 sm:p-9">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E6EFEA] text-[#183A32]">
              <Check className="w-6 h-6" />
            </div>
            <h1 className="mt-5 text-2xl sm:text-3xl font-semibold tracking-tight">
              {copy.wizard.successTitle}
            </h1>
            <p className="mt-2 text-[14.5px] text-[#53514B] leading-[1.6]">{copy.wizard.successBody}</p>
            <div className="mt-5 rounded-[8px] bg-[#F6F5F1] border border-[#DFDDD5] px-4 py-3 text-[12px] studio-mono">
              {copy.wizard.referenceLabel}: <strong>{referenceId}</strong>
            </div>

            {briefRows.length ? (
              <div className="mt-6">
                <div className="text-[11px] studio-mono uppercase tracking-[0.14em] text-[#7D7A72] mb-3">
                  {copy.wizard.briefHeading}
                </div>
                <ul className="space-y-2.5">
                  {briefRows.map((row) => (
                    <li
                      key={row.label}
                      className="flex justify-between gap-4 border-b border-[#ECEAE3] pb-2 text-[13px]"
                    >
                      <span className="text-[#7D7A72]">{row.label}</span>
                      <span className="font-medium text-right">{row.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-7">
              <div className="text-[11px] studio-mono uppercase tracking-[0.14em] text-[#7D7A72] mb-3">
                {copy.wizard.nextStepsHeading}
              </div>
              <ol className="space-y-3">
                {copy.wizard.nextSteps.map((step, i) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF1E8] text-[11px] font-semibold text-[#C2410C]">
                      {i + 1}
                    </span>
                    <div>
                      <div className="text-[14px] font-semibold">{step.title}</div>
                      <div className="text-[13px] text-[#6B6860]">{step.description}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={`tel:${copy.contact.phoneMobile.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-2 rounded-lg bg-[#121211] text-white px-5 py-2.5 text-sm font-semibold"
              >
                <Phone className="w-4 h-4" />
                {copy.wizard.callUsLabel}
              </a>
              <Link
                href="/"
                className="rounded-lg border border-[#D4D1C7] px-5 py-2.5 text-sm font-semibold"
              >
                {copy.wizard.homeLabel}
              </Link>
              <button
                type="button"
                onClick={() => {
                  setReferenceId(null)
                  setState(DEFAULT_STATE)
                  goTo("type")
                }}
                className="rounded-lg border border-[#D4D1C7] px-5 py-2.5 text-sm font-semibold cursor-pointer"
              >
                {copy.wizard.anotherLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh w-full bg-white font-sans">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-[320px] shrink-0 flex-col border-r border-[#E5E3DC] bg-[#F6F5F1] sticky top-0 h-dvh">
        <div className="px-6 pt-6 pb-4">
          <StudioLogo href="/" size="sm" />
        </div>

        <nav className="flex-1 overflow-y-auto px-4 pb-4">
          <ol className="space-y-1">
            {flow.map((key, i) => {
              const done = i < currentIndex
              const active = i === currentIndex
              const clickable = done
              return (
                <li key={key}>
                  <button
                    type="button"
                    disabled={!clickable}
                    onClick={() => clickable && goTo(key)}
                    className={`w-full flex items-center gap-3 rounded-[8px] px-3 py-2.5 text-left transition-colors ${
                      active
                        ? "bg-white border border-[#DFDDD5]"
                        : clickable
                          ? "hover:bg-white/70 cursor-pointer"
                          : "opacity-55 cursor-default"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] studio-mono font-medium ${
                        done
                          ? "bg-[#EA580C] text-white"
                          : active
                            ? "border-2 border-[#EA580C] text-[#EA580C]"
                            : "border border-[#C6C3B8] text-[#7D7A72]"
                      }`}
                    >
                      {done ? <Check className="w-3.5 h-3.5" /> : String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`text-[13px] font-medium truncate ${
                        active ? "text-[#121211]" : "text-[#53514B]"
                      }`}
                    >
                      {copy.wizard.steps[key].title}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>

          <div className="mt-6 rounded-[10px] border border-[#DFDDD5] bg-white/80 p-4">
            <div className="text-[11px] studio-mono uppercase tracking-[0.14em] text-[#7D7A72]">
              {copy.wizard.briefHeading}
            </div>
            {briefRows.length ? (
              <ul className="mt-3 space-y-2">
                {briefRows.slice(0, 6).map((row) => (
                  <li key={row.label} className="text-[12px]">
                    <div className="text-[#9A968C] truncate">{row.label}</div>
                    <div className="font-medium text-[#121211] truncate">{row.value}</div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[12.5px] text-[#7D7A72] leading-relaxed">
                {copy.wizard.emptyBrief}
              </p>
            )}
          </div>
        </nav>

        <div className="border-t border-[#E5E3DC] px-6 py-4 space-y-2 text-[12.5px]">
          <a
            href={`tel:${copy.contact.phoneMobile.replace(/\s/g, "")}`}
            className="flex items-center gap-2 text-[#53514B] hover:text-[#EA580C]"
          >
            <Phone className="w-3.5 h-3.5" />
            {copy.contact.phoneMobile}
          </a>
          <a
            href={`mailto:${copy.contact.email}`}
            className="flex items-center gap-2 text-[#53514B] hover:text-[#EA580C]"
          >
            <Mail className="w-3.5 h-3.5" />
            {copy.contact.email}
          </a>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col min-h-dvh">
        {/* Mobile top bar */}
        <div className="lg:hidden sticky top-0 z-40 border-b border-[#E5E3DC] bg-white/95 backdrop-blur">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <StudioLogo href="/" size="sm" />
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#F6F5F1] border border-[#DFDDD5] px-2.5 py-1 text-[11px] studio-mono font-medium">
                {currentIndex + 1}/{flow.length}
              </span>
              <Link
                href="/"
                className="rounded-lg border border-[#EBEBEB] px-3 py-1.5 text-sm font-medium"
              >
                {copy.wizard.exitLabel}
              </Link>
            </div>
          </div>
          <div className="h-1 w-full bg-[#ECEAE3]">
            <div
              className="h-full bg-[#EA580C] transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / flow.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Desktop header actions */}
        <header className="hidden lg:flex sticky top-0 z-40 items-center justify-end gap-2 border-b border-[#EBEBEB] bg-white px-8 py-3">
          <div className="inline-flex items-center rounded-full border border-[#EBEBEB] p-0.5 text-[12px] font-semibold">
            <button
              type="button"
              onClick={() => setLang("el")}
              className={`rounded-full px-2.5 py-1 cursor-pointer ${lang === "el" ? "bg-[#222] text-white" : "text-[#717171]"}`}
            >
              ΕΛ
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-full px-2.5 py-1 cursor-pointer ${lang === "en" ? "bg-[#222] text-white" : "text-[#717171]"}`}
            >
              EN
            </button>
          </div>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="rounded-lg border border-[#EBEBEB] px-3 py-1.5 text-sm font-medium cursor-pointer"
          >
            {copy.wizard.saveExitLabel}
          </button>
          <Link
            href="/"
            className="rounded-lg border border-[#EBEBEB] px-3 py-1.5 text-sm font-medium"
          >
            {copy.wizard.exitLabel}
          </Link>
        </header>

        <div className={`flex min-h-0 flex-1 flex-col overflow-y-auto ${SCROLL_PB}`}>
          <div className="mx-auto w-full max-w-[760px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
            <div className="mb-7">
              <div className="text-[11px] studio-mono uppercase tracking-[0.16em] text-[#EA580C] font-medium">
                {stepLabel}
              </div>
              <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#121211]">
                {stepTitle.title}
              </h1>
              <p className="mt-2 text-[14.5px] text-[#717171] max-w-xl">{stepTitle.description}</p>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {!advancing ? (
                <motion.div
                  key={currentKey}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduce ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                >
                  {stepBody}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        <WizardFooter
          onNext={handleNext}
          onBack={handleBack}
          onSkip={handleSkip}
          canSkip={OPTIONAL_WIZARD_STEPS.has(currentKey)}
          isFirstStep={currentIndex === 0}
          isLastStep={currentIndex === flow.length - 1}
          isNextDisabled={!canProceed}
          isLoading={isPending || advancing}
          currentStep={currentIndex + 1}
          totalSteps={flow.length}
          nextLabel={copy.wizard.nextLabel}
          backLabel={copy.wizard.backLabel}
          skipLabel={copy.wizard.skipLabel}
          submitLabel={copy.wizard.submitLabel}
          submittingLabel={copy.wizard.submittingLabel}
        />
      </div>
    </div>
  )
}
