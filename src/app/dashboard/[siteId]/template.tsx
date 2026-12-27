"use client"

import { motion } from "framer-motion"
import { usePathname } from "next/navigation"

export default function Template({ children }: { children: React.ReactNode }) {
    // A transform makes the full-screen overview relative to this empty wrapper.
    const path = usePathname()
    if (/^\/dashboard\/[^/]+(\/projects\/settings(\/[^/]+)?)?\/?$/.test(path)) return children
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ease: "easeInOut", duration: 0.3 }}
        >
            {children}
        </motion.div>
    )
}
