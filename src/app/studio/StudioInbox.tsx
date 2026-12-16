"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

type InquirySource = "start" | "contact"
type InquiryStatus = "new" | "read"
type Filter = "all" | InquirySource

type StudioInquiry = {
  id: string
  referenceId: string
  source: InquirySource
  status: InquiryStatus
  name: string
  email: string
  phone: string | null
  company: string | null
  interest: string | null
  industry: string | null
  features: string[]
  pages: string | null
  assets: string[]
  domain: string | null
  timeline: string | null
  budget: string | null
  preferredContact: string | null
  demo: string | null
  packageId: string | null
  selectedItem: string | null
  message: string
  createdAt: string
}

function formatDate(value: string) {
  try {
    return new Intl.DateTimeFormat("el-GR", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value))
  } catch {
    return value
  }
}

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-2 text-sm sm:grid-cols-[9rem_1fr]">
      <dt className="text-[#7D7A72]">{label}</dt>
      <dd className="break-words text-[#E8E6DF]">{value}</dd>
    </div>
  )
}

export function StudioInbox() {
  const [filter, setFilter] = useState<Filter>("all")
  const [inquiries, setInquiries] = useState<StudioInquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)

  const load = useCallback(async (nextFilter: Filter) => {
    setLoading(true)
    setError(null)
    try {
      const qs = nextFilter === "all" ? "" : `?source=${nextFilter}`
      const res = await fetch(`/api/studio/inquiries${qs}`)
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean
        inquiries?: StudioInquiry[]
        error?: string
      }
      if (!res.ok || !data.ok) {
        setError(data.error || "Αποτυχία φόρτωσης.")
        setInquiries([])
        return
      }
      setInquiries(data.inquiries || [])
    } catch {
      setError("Αποτυχία φόρτωσης.")
      setInquiries([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load(filter)
  }, [filter, load])

  const counts = useMemo(() => {
    const start = inquiries.filter((i) => i.source === "start").length
    const contact = inquiries.filter((i) => i.source === "contact").length
    return {
      all: inquiries.length,
      start,
      contact,
      unread: inquiries.filter((i) => i.status === "new").length,
    }
  }, [inquiries])

  async function markRead(inquiry: StudioInquiry) {
    if (inquiry.status === "read") return
    setInquiries((prev) =>
      prev.map((row) => (row.id === inquiry.id ? { ...row, status: "read" } : row))
    )
    try {
      await fetch("/api/studio/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: inquiry.id, status: "read" }),
      })
    } catch {
      /* keep optimistic state */
    }
  }

  function toggleOpen(inquiry: StudioInquiry) {
    const next = openId === inquiry.id ? null : inquiry.id
    setOpenId(next)
    if (next) void markRead(inquiry)
  }

  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: "Όλα" },
    { id: "start", label: "Start" },
    { id: "contact", label: "Contact" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-[#A3A097]">
            Briefs από /start και μηνύματα από /contact.
          </p>
          {!loading ? (
            <p className="mt-1 text-xs text-[#7D7A72]">
              {counts.unread > 0
                ? `${counts.unread} νέα · ${counts.all} συνολικά σε αυτό το φίλτρο`
                : `${counts.all} συνολικά σε αυτό το φίλτρο`}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = filter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-[#F6F5F1] text-[#121211]"
                    : "border border-white/15 text-[#C6C3B8] hover:border-white/30 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-[#A3A097]">Φόρτωση…</p>
      ) : null}

      {error ? (
        <p className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      {!loading && !error && inquiries.length === 0 ? (
        <div className="rounded-lg border border-dashed border-white/15 px-6 py-16 text-center">
          <p className="text-base font-medium text-[#E8E6DF]">Κενό inbox</p>
          <p className="mt-2 text-sm text-[#A3A097]">
            Τα νέα briefs και contact messages θα εμφανίζονται εδώ.
          </p>
        </div>
      ) : null}

      <ul className="space-y-3">
        {inquiries.map((inquiry) => {
          const open = openId === inquiry.id
          return (
            <li
              key={inquiry.id}
              className={`overflow-hidden rounded-lg border ${
                inquiry.status === "new"
                  ? "border-[#EA580C]/45 bg-white/[0.04]"
                  : "border-white/10 bg-white/[0.02]"
              }`}
            >
              <button
                type="button"
                onClick={() => toggleOpen(inquiry)}
                className="flex w-full items-start justify-between gap-4 px-4 py-4 text-left sm:px-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide ${
                        inquiry.source === "start"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-sky-500/15 text-sky-300"
                      }`}
                    >
                      {inquiry.source}
                    </span>
                    {inquiry.status === "new" ? (
                      <span className="rounded-full bg-[#EA580C]/20 px-2 py-0.5 text-[11px] font-medium text-[#FDBA74]">
                        νέο
                      </span>
                    ) : null}
                    <span className="font-mono text-[11px] text-[#7D7A72]">
                      {inquiry.referenceId}
                    </span>
                  </div>
                  <p className="mt-2 truncate text-[15px] font-medium text-[#F6F5F1]">
                    {inquiry.name}
                    {inquiry.company ? (
                      <span className="font-normal text-[#A3A097]"> · {inquiry.company}</span>
                    ) : null}
                  </p>
                  <p className="mt-1 truncate text-sm text-[#A3A097]">
                    {inquiry.email}
                    {inquiry.phone ? ` · ${inquiry.phone}` : ""}
                  </p>
                  {(inquiry.interest || inquiry.selectedItem || inquiry.demo) && (
                    <p className="mt-1 truncate text-sm text-[#C6C3B8]">
                      {[inquiry.interest, inquiry.packageId, inquiry.demo, inquiry.industry]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs text-[#7D7A72]">{formatDate(inquiry.createdAt)}</p>
                  <p className="mt-2 text-xs text-[#A3A097]">{open ? "Κλείσιμο" : "Άνοιγμα"}</p>
                </div>
              </button>

              {open ? (
                <div className="border-t border-white/10 px-4 py-4 sm:px-5">
                  <dl className="space-y-2.5">
                    <DetailRow label="Email" value={inquiry.email} />
                    <DetailRow label="Τηλέφωνο" value={inquiry.phone} />
                    <DetailRow label="Εταιρεία" value={inquiry.company} />
                    <DetailRow label="Ενδιαφέρον" value={inquiry.interest} />
                    <DetailRow label="Κλάδος" value={inquiry.industry} />
                    <DetailRow label="Σελίδες" value={inquiry.pages} />
                    <DetailRow
                      label="Features"
                      value={inquiry.features.length ? inquiry.features.join(", ") : null}
                    />
                    <DetailRow
                      label="Assets"
                      value={inquiry.assets.length ? inquiry.assets.join(", ") : null}
                    />
                    <DetailRow label="Domain" value={inquiry.domain} />
                    <DetailRow label="Timeline" value={inquiry.timeline} />
                    <DetailRow label="Budget" value={inquiry.budget} />
                    <DetailRow label="Επικοινωνία" value={inquiry.preferredContact} />
                    <DetailRow label="Demo" value={inquiry.demo} />
                    <DetailRow label="Package" value={inquiry.packageId} />
                    <DetailRow label="Selected" value={inquiry.selectedItem} />
                  </dl>
                  <div className="mt-4 rounded-md border border-white/10 bg-black/20 px-4 py-3">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#7D7A72]">
                      Μήνυμα
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#E8E6DF]">
                      {inquiry.message}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a
                      href={`mailto:${inquiry.email}?subject=Re:%20${encodeURIComponent(inquiry.referenceId)}`}
                      className="inline-flex items-center rounded-md bg-[#F6F5F1] px-3 py-2 text-sm font-medium text-[#121211] transition-colors hover:bg-white"
                    >
                      Απάντηση email
                    </a>
                    {inquiry.phone ? (
                      <a
                        href={`tel:${inquiry.phone.replace(/\s/g, "")}`}
                        className="inline-flex items-center rounded-md border border-white/20 px-3 py-2 text-sm text-[#E8E6DF] transition-colors hover:border-white/40"
                      >
                        Κλήση
                      </a>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
