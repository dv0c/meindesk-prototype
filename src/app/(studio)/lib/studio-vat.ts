"use client"

import { useEffect, useState } from "react"

export const STUDIO_VAT_RATE = 0.24
export const STUDIO_VAT_KEY = "meindesk-studio-vat-inc"

export function formatStudioMoney(amountExVat: number, includeVat: boolean, locale: "el" | "en" = "el") {
  const value = includeVat ? Math.round(amountExVat * (1 + STUDIO_VAT_RATE)) : amountExVat
  const formatted = value.toLocaleString(locale === "el" ? "el-GR" : "en-GB")
  return `€${formatted}`
}

export function useStudioVat() {
  const [includeVat, setIncludeVat] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      setIncludeVat(localStorage.getItem(STUDIO_VAT_KEY) === "1")
    } catch {
      /* ignore */
    }
    setReady(true)
  }, [])

  const setVat = (next: boolean) => {
    setIncludeVat(next)
    try {
      localStorage.setItem(STUDIO_VAT_KEY, next ? "1" : "0")
    } catch {
      /* ignore */
    }
  }

  return { includeVat, setIncludeVat: setVat, ready }
}
