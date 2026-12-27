"use client"

import { motion, useReducedMotion } from "framer-motion"
import type React from "react"

interface RevealProps {
  children: React.ReactNode
  className?: string
  delay?: number
  y?: number
}

export function Reveal({ children, className = "", delay = 0, y = 12 }: RevealProps) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      data-studio-reveal=""
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={reduce ? { duration: 0 } : { duration: 0.35, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
