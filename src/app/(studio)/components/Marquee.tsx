"use client"

import type React from "react"

interface MarqueeProps {
  children: React.ReactNode
  duration?: number
  reverse?: boolean
  className?: string
  pauseOnHover?: boolean
}

export function Marquee({
  children,
  duration = 40,
  reverse = false,
  className = "",
  pauseOnHover = true,
}: MarqueeProps) {
  return (
    <div
      className={`studio-marquee studio-marquee-fade overflow-hidden ${pauseOnHover ? "" : ""} ${className}`}
    >
      <div
        className="studio-marquee-track"
        data-reverse={reverse ? "true" : "false"}
        style={{ ["--marquee-duration" as string]: `${duration}s` }}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  )
}
