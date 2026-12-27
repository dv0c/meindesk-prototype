import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { PrototypeLogo } from "@/builder/PrototypeLogo"
import type { StudioLang } from "../../data/studio-content"

export function PrototypeSection({ lang }: { lang: StudioLang }) {
  const el = lang === "el"
  return (
    <section id="prototype" aria-labelledby="prototype-title" className="scroll-mt-20 bg-[#171715] py-14 text-white sm:py-20">
      <div className="studio-container grid items-center gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div>
          <PrototypeLogo />
          <h2 id="prototype-title" className="mt-6 text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl xl:text-5xl">
            {el ? "Φτιάξτε το δικό σας site με το Prototype" : "Build your own site with Prototype"}
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[#d3d1ca]">
            {el
              ? "Ξεκινήστε με ένα έτοιμο site. Αλλάξτε κείμενα και εικόνες στον καμβά και δείτε πώς φαίνεται η σελίδα σε κινητό, tablet και υπολογιστή."
              : "Start with a sample site. Edit text and images on the canvas, then preview your page on a phone, tablet and desktop."}
          </p>
          <Link href={el ? "/prototype" : "/prototype?lang=en"} prefetch={false} className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-md bg-[#ff792e] px-5 text-sm font-semibold text-black transition-colors hover:bg-[#ff985c]">
            {el ? "Ανακαλύψτε το Prototype" : "Explore Prototype"}
            <ArrowUpRight aria-hidden className="size-4" />
          </Link>
          <p className="mt-3 text-sm text-[#c8c5bc]">
            {el ? "Δοκιμάστε τον editor χωρίς εγγραφή." : "Try the editor without signing up."}
          </p>
        </div>
        <Image
          src="/studio/prototype-editor.webp"
          width={1440}
          height={900}
          sizes="(min-width: 1024px) 55vw, 95vw"
          className="w-full rounded-xl border border-white/15 shadow-2xl"
          alt={el ? "Ο καμβάς του Prototype με τα επίπεδα της σελίδας και τις ρυθμίσεις σχεδίασης" : "Prototype canvas with page layers and design controls"}
        />
      </div>
    </section>
  )
}
