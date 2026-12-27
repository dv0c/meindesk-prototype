import { IconHints } from "@/builder/IconHints"
import type { Metadata } from "next"
export const metadata: Metadata = {
  title: { default: "Prototype by MeinDesk", template: "%s · Prototype" },
  description: "Design, write and publish websites with your team.",
  icons: { icon: "/PrototypeFav.png", apple: "/PrototypeFav.png" },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <IconHints />
      {children}
    </>
  )
}
