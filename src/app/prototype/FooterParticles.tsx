"use client"

import { useEffect, useRef } from "react"
import s from "./landing.module.css"

// Normalized heights of the three plumes along the bottom edge.
const ridge = [
  0, 0.01, 0.025, 0.05, 0.08, 0.12, 0.17, 0.29, 0.45, 0.65, 0.95, 0.56, 0.81, 0.39, 0.56, 0.49, 0.28,
  0.18, 0.12, 0.08, 0.05, 0.02, 0,
]

export function FooterParticles() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0,
      last = 0,
      time = 0,
      visible = false
    // Listen on the footer so the canvas never intercepts links.
    const footer = canvas.closest("footer")!
    let targetX = 0,
      targetY = 0,
      cursorX = 0,
      cursorY = 0,
      strength = 0,
      inside = false
    function move(event: PointerEvent) {
      if (event.pointerType === "touch" || motion.matches || !visible) return
      const rect = canvas.getBoundingClientRect()
      targetX = ((event.clientX - rect.left) * canvas.width) / rect.width
      targetY = ((event.clientY - rect.top) * canvas.height) / rect.height
      if (!strength) {
        cursorX = targetX
        cursorY = targetY
      }
      inside = targetY >= 0 && targetY <= canvas.height
    }
    function leave() {
      inside = false
    }
    let particles = new Float32Array()
    function resize() {
      const ratio = Math.min(2, devicePixelRatio, 2000 / canvas.clientWidth)
      canvas.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
      const count = Math.min(60000, Math.max(9000, canvas.width * 30))
      particles = new Float32Array(count * 5)
      for (let i = 0; i < particles.length; i += 5) {
        const x = Math.random() * (ridge.length - 1)
        const j = Math.floor(x)
        const height = ridge[j] + (ridge[j + 1] - ridge[j]) * (x - j)
        // Sample more densely at the peaks. A sparse outer layer escapes the ridge.
        if (Math.random() > height + 0.11) {
          i -= 5
          continue
        }
        particles[i] = x / (ridge.length - 1)
        particles[i + 1] = Math.random()
        particles[i + 2] = Math.random() * 0.12 + 0.075
        particles[i + 3] =
          height * (0.86 + Math.random() * 0.26) + (Math.random() < 0.1 ? Math.random() * 0.5 : 0)
        particles[i + 4] = Math.random() * Math.PI * 2
      }
      schedule()
    }
    function draw(now: number) {
      frame = 0
      if (!visible || document.hidden) return
      if (last && now - last < 30 && !motion.matches) {
        frame = requestAnimationFrame(draw)
        return
      }
      if (last) time += Math.min(0.06, (now - last) / 1000)
      last = now
      const { width: w, height: h } = canvas
      ctx!.clearRect(0, 0, w, h)
      const size = Math.max(1.2, w / 970)
      cursorX += (targetX - cursorX) * 0.35
      cursorY += (targetY - cursorY) * 0.35
      strength += ((inside ? 1 : 0) - strength) * (inside ? 0.28 : 0.14)
      if (strength < 0.002) strength = 0
      const reach = Math.min(w * 0.17, (135 * w) / canvas.clientWidth)
      const sway = Math.sin(time * 0.72) * 0.012
      for (let layer = 0; layer < 3; layer++) {
        ctx!.fillStyle = ["#f6dcc076", "#ffebd4aa", "#fff1deec"][layer]
        const radius = size * (0.64 + layer * 0.34)
        for (let i = layer * 5; i < particles.length; i += 15) {
          const age = (particles[i + 1] + time * particles[i + 2]) % 1
          const phase = particles[i + 4]
          const y = age * particles[i + 3] * (1 + 0.045 * Math.sin(time * 1.6 + particles[i] * 22))
          const x = particles[i] + y * (sway + 0.024 * Math.sin(phase + time * 1.3 + age * 6))
          const r = radius * Math.min(1, (1 - age) * 8)
          let px = x * w,
            py = (1 - y) * h
          if (strength) {
            const dx = px - cursorX,
              dy = py - cursorY
            const distance2 = dx * dx + dy * dy
            if (distance2 < reach * reach) {
              const push = strength * (1 - Math.sqrt(distance2) / reach) ** 2 * (1.7 + layer * 0.35)
              px += dx * push
              py += dy * push
            }
          }
          ctx!.fillRect(px, py, r, r)
        }
      }
      if (!motion.matches) frame = requestAnimationFrame(draw)
    }
    function schedule() {
      cancelAnimationFrame(frame)
      last = 0
      inside = false
      strength = 0
      if (visible && !document.hidden) frame = requestAnimationFrame(draw)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    })
    const bounds = new ResizeObserver(resize)
    bounds.observe(canvas)
    observer.observe(canvas)
    footer.addEventListener("pointermove", move)
    footer.addEventListener("pointerleave", leave)
    footer.addEventListener("pointercancel", leave)
    window.addEventListener("scroll", leave, { passive: true })
    motion.addEventListener("change", schedule)
    document.addEventListener("visibilitychange", schedule)
    return () => {
      cancelAnimationFrame(frame)
      footer.removeEventListener("pointermove", move)
      footer.removeEventListener("pointerleave", leave)
      footer.removeEventListener("pointercancel", leave)
      window.removeEventListener("scroll", leave)
      observer.disconnect()
      bounds.disconnect()
      motion.removeEventListener("change", schedule)
      document.removeEventListener("visibilitychange", schedule)
    }
  }, [])
  return <canvas aria-hidden="true" ref={ref} className={s.plume} />
}
