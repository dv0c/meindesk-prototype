"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { MouseEvent } from "react"

interface StudioLogoProps {
  href?: string | null
  size?: "sm" | "md" | "lg" | "xl"
  showStudio?: boolean
  tone?: "dark" | "light"
  className?: string
  /** Force the Prototype-style fill (intro / programmatic). */
  filled?: boolean
  /** Split "Studio" into letters for intro stagger reveal. */
  revealStudio?: boolean
}

const SIZE = {
  sm: "text-xl",
  md: "text-2xl",
  lg: "text-[1.75rem] sm:text-3xl",
  xl: "text-4xl sm:text-5xl md:text-6xl",
} as const

const STUDIO_LETTERS = "Studio".split("")

export function StudioLogo({
  href = "/",
  size = "md",
  showStudio = true,
  tone = "dark",
  className = "",
  filled = false,
  revealStudio = false,
}: StudioLogoProps) {
  const pathname = usePathname()
  const letters = "EINDESK".split("")
  const letterTone =
    tone === "light" ? "studio-logo-letter--light" : "studio-logo-letter--dark"
  const studioClass =
    tone === "light" ? "text-[#E8E5DC]" : "text-[#6B6860]"

  const content = (
    <span
      className={`studio-logo-mark group ${SIZE[size]} ${filled ? "is-logo-filled" : ""} ${className}`}
      data-logo-mark=""
    >
      <span className="studio-logo-word studio-display">
        <span className="text-[#EA580C]">M</span>
        {letters.map((letter, i) => (
          <span
            key={`${letter}-${i}`}
            className={`studio-logo-letter ${letterTone}`}
            style={{ transitionDelay: `${i * 30}ms` }}
          >
            {letter}
          </span>
        ))}
      </span>
      {showStudio ? (
        <span
          className={`studio-logo-studio studio-sans ${studioClass}`}
          data-studio-word={revealStudio ? "" : undefined}
        >
          {revealStudio
            ? STUDIO_LETTERS.map((letter, i) => (
                <span
                  key={`${letter}-${i}`}
                  data-studio-letter=""
                  className="studio-logo-studio-letter"
                >
                  {letter}
                </span>
              ))
            : "Studio"}
        </span>
      ) : null}
    </span>
  )

  if (!href) return content

  const isHomeTarget = href === "/" || href === ""
  const onHome = pathname === "/" || pathname === ""

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    if (!isHomeTarget || !onHome) return
    e.preventDefault()
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={`inline-flex items-center ${tone === "light" ? "text-[#F6F5F1]" : "text-[#121211]"}`}
    >
      {content}
    </Link>
  )
}
