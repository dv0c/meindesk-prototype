"use client"

import { useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import Link from "next/link"
import type React from "react"

interface MagneticButtonProps {
  href?: string
  onClick?: () => void
  children: React.ReactNode
  className?: string
  type?: "button" | "submit"
  disabled?: boolean
}

export function MagneticButton({
  href,
  onClick,
  children,
  className = "",
  type = "button",
  disabled = false,
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const reduce = useReducedMotion()

  const handleMove = (e: React.MouseEvent) => {
    if (reduce || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    setOffset({ x: x * 0.18, y: y * 0.18 })
  }

  const reset = () => setOffset({ x: 0, y: 0 })

  const sharedClass = `inline-flex items-center justify-center gap-2 rounded-[6px] bg-[#EA580C] hover:bg-[#C2410C] text-white px-6 py-3.5 text-[14px] font-medium transition-colors active:scale-[0.98] ${className}`

  if (href) {
    return (
      <motion.div
        style={{ x: offset.x, y: offset.y }}
        transition={{ type: "spring", stiffness: 280, damping: 20, mass: 0.4 }}
      >
        <Link
          ref={ref as React.RefObject<HTMLAnchorElement>}
          href={href}
          className={sharedClass}
          onMouseMove={handleMove}
          onMouseLeave={reset}
        >
          {children}
        </Link>
      </motion.div>
    )
  }

  return (
    <motion.button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      className={`${sharedClass} cursor-pointer disabled:opacity-60`}
      style={{ x: offset.x, y: offset.y }}
      transition={{ type: "spring", stiffness: 280, damping: 20, mass: 0.4 }}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      onClick={onClick}
    >
      {children}
    </motion.button>
  )
}
