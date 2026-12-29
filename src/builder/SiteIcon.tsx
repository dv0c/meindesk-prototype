"use client"
import { useState, type ReactNode } from "react"

export function SiteIcon({
  src,
  size = 20,
  children,
}: {
  src?: string
  size?: number
  children: ReactNode
}) {
  const [failed, setFailed] = useState("")
  if (!src || src === failed) return <>{children}</>
  return (
    <img
      alt=""
      src={src}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setFailed(src)}
      style={{ width: size, height: size, objectFit: "contain", borderRadius: "22%", flexShrink: 0 }}
    />
  )
}
