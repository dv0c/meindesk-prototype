"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import type { StudioLang } from "../../data/studio-content"

/** Static homepage teasers — not fetched from DB (see plan). */
const HARDCODED_POSTS = [
  {
    slug: "kataskevi-istoselidas-amaliada",
    titleEl: "Κατασκευή ιστοσελίδας στην Αμαλιάδα",
    titleEn: "Website development in Amaliada",
    briefEl:
      "Γιατί μια καθαρή, γρήγορη ιστοσελίδα φέρνει τοπικούς πελάτες — και τι να προσέξετε στο SEO.",
    briefEn:
      "Why a clean, fast website brings local customers — and what to get right for SEO.",
    category: "SEO",
    image: "/studio/hero-bg.jpg",
  },
  {
    slug: "topiko-seo-ileia",
    titleEl: "Τοπικό SEO για επιχειρήσεις στην Ηλεία",
    titleEn: "Local SEO for businesses in Elis",
    briefEl:
      "Google Business, titles και δομή σελίδας ώστε να σας βρίσκουν όταν ψάχνουν υπηρεσίες στην περιοχή σας.",
    briefEn:
      "Google Business, titles, and page structure so customers find you for local searches.",
    category: "Local SEO",
    image: "/studio/hero-bg.jpg",
  },
  {
    slug: "e-shop-i-landing",
    titleEl: "E-shop ή landing page — τι χρειάζεστε πρώτα;",
    titleEn: "E-shop or landing page — what do you need first?",
    briefEl:
      "Απλή σύγκριση scope και κόστους για να ξεκινήσετε χωρίς υπερβολές.",
    briefEn:
      "A simple scope and cost comparison so you start without overbuilding.",
    category: "Web",
    image: "/studio/hero-bg.jpg",
  },
] as const

export function BlogSection({ lang }: { lang: StudioLang }) {
  const isEl = lang === "el"

  return (
    <section className="border-b border-[#DFDDD5] bg-white">
      <div className="studio-container py-16 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="studio-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#EA580C]">
              {isEl ? "Άρθρα" : "Blog"}
            </p>
            <h2 className="mt-3 studio-display text-[clamp(1.85rem,4vw,2.75rem)] leading-[0.95] tracking-[-0.02em] text-[#121211]">
              {isEl ? "Οδηγοί & insights" : "Guides & insights"}
            </h2>
            <p className="mt-3 text-[15px] leading-[1.7] text-[#6B6860]">
              {isEl
                ? "Σύντομα άρθρα για ιστοσελίδες, SEO και ψηφιακή παρουσία."
                : "Short articles on websites, SEO, and digital presence."}
            </p>
          </div>
          <Link
            href="/articles"
            className="inline-flex items-center gap-2 text-[13px] font-medium text-[#EA580C] hover:underline"
          >
            {isEl ? "Όλα τα άρθρα" : "All articles"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {HARDCODED_POSTS.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/articles/${post.slug}`}
                className="group flex h-full flex-col overflow-hidden border border-[#DFDDD5] bg-[#F6F5F1] transition-colors hover:border-[#EA580C]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#EAE8E1]">
                  <Image
                    src={post.image}
                    alt=""
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="studio-mono text-[10px] uppercase tracking-[0.14em] text-[#7D7A72]">
                    {post.category}
                  </span>
                  <h3 className="mt-3 text-[16px] font-semibold tracking-tight text-[#121211] group-hover:text-[#EA580C]">
                    {isEl ? post.titleEl : post.titleEn}
                  </h3>
                  <p className="mt-2 flex-1 text-[13.5px] leading-[1.65] text-[#6B6860]">
                    {isEl ? post.briefEl : post.briefEn}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#EA580C]">
                    {isEl ? "Διαβάστε" : "Read"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
