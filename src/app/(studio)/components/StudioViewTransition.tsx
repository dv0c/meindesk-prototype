"use client"

import { useEffect, useState, type ReactNode, ViewTransition } from "react"

/**
 * ViewTransition that activates after mount so React Strict Mode
 * (dev double-mount) does not register the same name twice at once.
 */
export function StudioViewTransition({
  name,
  share = "morph",
  children,
}: {
  name: string
  share?: "morph" | "none" | (string & {})
  children: ReactNode
}) {
  const [active, setActive] = useState(false)

  useEffect(() => {
    setActive(true)
  }, [])

  if (!active) return children

  return (
    <ViewTransition name={name} share={share} default="none">
      {children}
    </ViewTransition>
  )
}
