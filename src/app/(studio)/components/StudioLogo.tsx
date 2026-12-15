"use client"

import Link from "next/link"

interface StudioLogoProps {
  href?: string | null
  size?: "sm" | "md" | "lg" | "xl"
  showStudio?: boolean
  tone?: "dark" | "light"
  className?: string
}

const SIZE = {
  sm: "text-xl",
  md: "text-2xl",
  lg: "text-[1.75rem] sm:text-3xl",
  xl: "text-4xl sm:text-5xl md:text-6xl",
} as const

export function StudioLogo({
  href = "/",
  size = "md",
  showStudio = true,
  tone = "dark",
  className = "",
}: StudioLogoProps) {
  const letters = "EINDESK".split("")
  const letterClass =
    tone === "light"
      ? "text-[#F6F5F1]"
      : "studio-logo-letter transition-colors duration-200"
  const studioClass =
    tone === "light" ? "text-[#D8D5CC]" : "text-[#53514B]"

  const content = (
    <span className={`group inline-flex items-baseline gap-2 ${className}`}>
      <span
        className={`studio-display ${SIZE[size]} tracking-tight flex leading-none`}
      >
        <span className="text-[#EA580C]">M</span>
        {letters.map((letter, i) => (
          <span key={`${letter}-${i}`} className={letterClass}>
            {letter}
          </span>
        ))}
      </span>
      {showStudio ? (
        <span className={`studio-serif italic text-[0.95em] leading-none ${studioClass}`}>
          Studio
        </span>
      ) : null}
    </span>
  )

  if (!href) return content

  return (
    <Link
      href={href}
      className={`inline-flex items-center ${tone === "light" ? "text-[#F6F5F1]" : "text-[#121211]"}`}
    >
      {content}
    </Link>
  )
}
