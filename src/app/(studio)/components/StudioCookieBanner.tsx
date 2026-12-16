"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import type { StudioCopy } from "../data/studio-content"

export const STUDIO_COOKIE_KEY = "meindesk-studio-cookie-ok"

export function StudioCookieBanner({ copy }: { copy: StudioCopy }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      if (!localStorage.getItem(STUDIO_COOKIE_KEY)) setVisible(true)
    } catch {
      setVisible(true)
    }
  }, [])

  const accept = () => {
    try {
      localStorage.setItem(STUDIO_COOKIE_KEY, "1")
    } catch {
      /* ignore */
    }
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-[80] p-4 sm:p-5">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 border border-[#DFDDD5] bg-[#F6F5F1] px-5 py-4 shadow-[0_-8px_40px_rgba(12,11,10,0.08)] sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13.5px] leading-[1.55] text-[#53514B]">
          {copy.legalPages.cookieBanner.message}{" "}
          <Link href="/cookies" className="underline underline-offset-2 hover:text-[#EA580C]">
            {copy.legalPages.cookieBanner.moreLabel}
          </Link>
        </p>
        <button
          type="button"
          onClick={accept}
          className="shrink-0 cursor-pointer bg-[#121211] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#EA580C]"
        >
          {copy.legalPages.cookieBanner.acceptLabel}
        </button>
      </div>
    </div>
  )
}
