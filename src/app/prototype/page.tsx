import { languages, metadataFor, origin } from "@/app/prototype/seo"
import { Examples, Inquiry, Ask } from "./Sections"
import styles from "./landing.module.css"
import { Showcase } from "./Showcase"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Layers, Newspaper, Palette } from "lucide-react"

import { getAuthSession } from "@/lib/auth"
import { Navigation } from "./Navigation"
import { MarketingFooter } from "./Marketing"

type Props = { searchParams: Promise<{ lang?: string }> }

export const generateMetadata = metadataFor("/prototype")
export default async function Prototype({ searchParams }: Props) {
  const en = (await searchParams).lang === "en"
  const signedIn = Boolean((await getAuthSession())?.user?.id)
  const features = [
    {
      icon: Layers,
      href: "/prototype/try/builder",
      image: "/studio/prototype-editor.webp",
      action: en ? "Try the builder" : "Δοκιμή σχεδιασμού",
      title: en ? "Page design" : "Σχεδιασμός σελίδας",
      body: en
        ? "Arrange images and text on the canvas. Check each layout on desktop, tablet and phone."
        : "Τοποθετήστε εικόνες και κείμενα στον καμβά. Ελέγξτε τη διάταξη σε υπολογιστή, tablet και κινητό.",
    },
    {
      icon: Newspaper,
      href: "/prototype/try/articles",
      image: "/studio/prototype-articles.webp",
      action: en ? "Try the article editor" : "Δοκιμή άρθρου",
      title: en ? "Article editor" : "Επεξεργασία άρθρων",
      body: en
        ? "Write articles, add images and edit headlines in the built-in CMS."
        : "Γράψτε άρθρα, προσθέστε εικόνες και επεξεργαστείτε τίτλους μέσα από το ενσωματωμένο CMS.",
    },
    {
      icon: Palette,
      href: "/prototype/try/theme",
      image: "/studio/prototype-theme.webp",
      action: en ? "Try the theme builder" : "Δοκιμή θέματος",
      title: en ? "Theme builder" : "Σχεδιασμός θέματος",
      body: en
        ? "Edit the shared article template. Change the cover, typography and related stories."
        : "Αλλάξτε το εξώφυλλο, τη γραμματοσειρά και τη διάταξη των σχετικών άρθρων στο κοινό πρότυπο.",
    },
  ]
  return (
    <main lang={en ? "en" : "el"} className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Prototype",
            url: languages("/prototype")[en ? "en" : "el"],
            inLanguage: en ? "en" : "el",
            applicationCategory: "DesignApplication",
            operatingSystem: "Web browser",
            publisher: { "@type": "Organization", name: "Meindesk", url: origin },
            featureList: features.map(({ title }) => title),
          }),
        }}
      />
      {!signedIn && (
        <Link className={styles.notice} href="/signup" prefetch={false}>
          {en ? "New to Prototype? Create an account" : "Πρώτη φορά στο Prototype; Δημιουργήστε λογαριασμό"}
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      )}
      <Navigation en={en} signedIn={signedIn} path="/prototype" />
      <section className={styles.hero}>
        <h1>{en ? "Build your next website" : "Φτιάξτε το επόμενο site σας"}</h1>
        <p>
          {en
            ? "Design pages, manage content and publish your website with your team, all in Prototype."
            : "Σχεδιάστε σελίδες, γράψτε άρθρα και δημοσιεύστε το site σας με την ομάδα σας μέσα από το Prototype."}
        </p>
        <div className={styles.actions}>
          <Link className={styles.primary} href={signedIn ? "/dashboard" : "/login"} prefetch={false}>
            {signedIn
              ? en ? "Open my dashboard" : "Τα έργα μου"
              : en ? "Sign in to Prototype" : "Είσοδος στην πλατφόρμα"}
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/prototype/try/builder" prefetch={false}>
            {en ? "Try the demo" : "Δοκιμή χωρίς εγγραφή"}
          </Link>
        </div>
      </section>
      <Showcase
        en={en}
        features={features.map(({ href, image, title, action, body }) => ({
          href,
          image,
          title,
          action,
          body,
        }))}
      />
      <section className={styles.overview} id="faq">
        <h2>{en ? "One workspace for your whole team" : "Όλη η ομάδα σε ένα περιβάλλον"}</h2>
        <div>
          {features.map(({ icon: Icon, title, body, href, action }) => (
            <details name="overview" key={href}>
              <summary>
                <Icon size={20} />
                {title}
              </summary>
              <p>{body}</p>
              <Link href={href} prefetch={false}>
                {action} ↗
              </Link>
            </details>
          ))}
        </div>
      </section>
      <Examples en={en} />
      <Inquiry en={en} />
      <section className={styles.tools} id="tools">
        <h2>{en ? "Explore the tools" : "Εξερευνήστε τα εργαλεία"}</h2>
        {features.map(({ href, title, action }, i) => (
          <Link key={href} href={href} prefetch={false}>
            <small>{["Design", "CMS", "Theme"][i]}</small>
            <h3>{action}</h3>
            <Image
              src={
                ["/prototype/photos/layouts.webp", "/prototype/photos/media.webp", "/prototype/photos/type.webp"][i]
              }
              alt={title}
              width={1536}
              height={1024}
              sizes="(max-width:800px) 90vw, 25vw"
            />
          </Link>
        ))}
      </section>
      <section className={styles.gallery} id="gallery">
        <h2>#MeindeskStudio</h2>
        <div>
          {[
            "greece-tours",
            "pilates",
            "sophia-platanisioti",
            "taverna",
            "lifesquare",
            "katalyma",
            "efindly",
            "kommotirio",
            "farmakeio",
            "choros-gamou",
          ].map((item, i) => {
            const src = "/studio/" + ([0, 2, 4, 6].includes(i) ? "work/" : "demos/") + item
            return (
              <a
                key={item}
                href={"/prototype/showcase-sites/" + item + (en ? "?lang=en" : "")}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Image
                  src={src + ".jpg"}
                  width={720}
                  height={480}
                  sizes="(max-width: 800px) 60vw, 31vw"
                  alt={item.replaceAll("-", " ")}
                />
              </a>
            )
          })}
        </div>
      </section>
      <Ask en={en} />
      <MarketingFooter en={en} />
    </main>
  )
}
