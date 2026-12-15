"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useInView, useReducedMotion } from "framer-motion"

function parseCounter(value: string): { prefix: string; num: number; suffix: string } | null {
  const match = value.match(/^([^\d]*)(\d+)(.*)$/)
  if (!match) return null
  return { prefix: match[1], num: Number(match[2]), suffix: match[3] }
}

export function CountUp({ value, className = "" }: { value: string; className?: string }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const parsed = useMemo(() => parseCounter(value), [value])
  const [display, setDisplay] = useState(parsed ? `${parsed.prefix}0${parsed.suffix}` : value)

  useEffect(() => {
    if (!parsed || reduce || !inView) {
      setDisplay(value)
      return
    }

    const duration = 900
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      const current = Math.round(parsed.num * eased)
      setDisplay(`${parsed.prefix}${current}${parsed.suffix}`)
      if (t < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, parsed, reduce, value])

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  )
}
