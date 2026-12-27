import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Layers, Newspaper, Palette } from "lucide-react"
import { PrototypeLogo } from "@/builder/PrototypeLogo"
import { getAuthSession } from "@/lib/auth"

type Props = { searchParams: Promise<{ lang?: string }> }

export async function generateMetadata({ searchParams }: Props) {
  const en = (await searchParams).lang === "en"
  return {
    title: en ? "Visual website builder & CMS" : "Σχεδιασμός ιστοσελίδων & CMS",
    description: en
      ? "Design pages, edit articles and publish your site with Prototype by Meindesk. Try the editor without an account."
      : "Σχεδιάστε σελίδες, γράψτε άρθρα και δημοσιεύστε το site σας με το Prototype της Meindesk. Δοκιμάστε τον editor χωρίς εγγραφή.",
  }
}

export default async function Prototype({ searchParams }: Props) {
  const en = (await searchParams).lang === "en"
  const signedIn = Boolean((await getAuthSession())?.user?.id)
  const accountUrl = signedIn ? "/dashboard" : "/signup"
  const accountLabel = signedIn ? "Dashboard" : en ? "Create account" : "Δημιουργία λογαριασμού"
  const features = [
    {
      icon: Layers,
      href: "/prototype/try/builder",
      image: "/studio/prototype-editor.webp",
      action: en ? "Try the builder" : "Δοκιμή σχεδιασμού",
      title: en ? "Page design" : "Σχεδιασμός σελίδας",
      body: en ? "Arrange images and text on the canvas. Check each layout on desktop, tablet and phone." : "Τοποθετήστε εικόνες και κείμενα στον καμβά. Ελέγξτε τη διάταξη σε υπολογιστή, tablet και κινητό.",
    },
    {
      icon: Newspaper,
      href: "/prototype/try/articles",
      image: "/studio/prototype-articles.webp",
      action: en ? "Try the article editor" : "Δοκιμή άρθρου",
      title: en ? "Article editor" : "Επεξεργασία άρθρων",
      body: en ? "Write articles, add images and edit headlines in the built-in CMS." : "Γράψτε άρθρα, προσθέστε εικόνες και επεξεργαστείτε τίτλους μέσα από το ενσωματωμένο CMS.",
    },
    {
      icon: Palette,
      href: "/prototype/try/theme",
      image: "/studio/prototype-theme.webp",
      action: en ? "Try the theme builder" : "Δοκιμή θέματος",
      title: en ? "Theme builder" : "Σχεδιασμός θέματος",
      body: en ? "Edit the shared article template. Change the cover, typography and related stories." : "Αλλάξτε το εξώφυλλο, τη γραμματοσειρά και τη διάταξη των σχετικών άρθρων στο κοινό πρότυπο.",
    },
  ]
  return (
    <main lang={en ? "en" : "el"} className="min-h-screen bg-[#111112] px-5 text-white sm:px-10">
      <div className="mx-auto max-w-6xl">
        <nav className="flex items-center gap-4 border-b border-white/15 py-5 text-sm sm:gap-7">
          <Link className="mr-auto inline-flex items-center gap-3" href="/">
            <PrototypeLogo />
            <span className="hidden text-xs text-zinc-400 sm:inline">by MEINDESK</span>
          </Link>
          <Link href={en ? "/prototype" : "/prototype?lang=en"} hrefLang={en ? "el" : "en"}>{en ? "ΕΛ" : "EN"}</Link>
          {!signedIn && <Link href="/login">{en ? "Sign in" : "Σύνδεση"}</Link>}
          <Link className="hidden rounded-full border border-white/25 px-5 py-2 hover:bg-white/10 sm:block" href={accountUrl}>{accountLabel}</Link>
        </nav>
        <section className="grid items-center gap-10 py-14 lg:grid-cols-[4fr_5fr] lg:gap-14 lg:py-28">
          <div>
            <p className="mb-5 text-xs font-semibold tracking-widest text-[#ff893d]">PROTOTYPE / WEBSITE BUILDER + CMS</p>
            <h1 className="text-[clamp(2.4rem,5vw,4.6rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-balance">
              {en ? "Design your site. Publish your stories." : "Σχεδιάστε το site σας. Γράψτε την ιστορία σας."}
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-zinc-300">
              {en ? "Build pages visually and update articles in the same workspace, without writing code." : "Στήστε τις σελίδες σας οπτικά και ενημερώστε τα άρθρα σας στο ίδιο περιβάλλον, χωρίς να γράψετε κώδικα."}
            </p>
            <Link href="/prototype/try/builder" prefetch={false} className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#ff792e] px-6 py-3.5 font-semibold text-black hover:bg-[#ff985c]">
              {en ? "Try Prototype" : "Δοκιμάστε το Prototype"} <ArrowUpRight size={18} />
            </Link>
            <p className="mt-3 text-sm text-zinc-400">{en ? "No sign-up. Demo edits stay in this browser." : "Χωρίς εγγραφή. Οι αλλαγές στο demo μένουν στον browser σας."}</p>
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-[#ffab60] via-[#f26325] to-[#832810] p-3 shadow-2xl sm:p-6">
            <Image priority src="/studio/prototype-editor.webp" width={1440} height={900} sizes="(min-width:1024px) 560px, 94vw" className="w-full rounded-lg shadow-xl" alt={en ? "Prototype visual editor" : "Ο οπτικός editor του Prototype"} />
          </div>
        </section>
        <section className="grid gap-8 border-y border-white/15 py-12 md:grid-cols-3 md:gap-12">
          {features.map(({ icon: Icon, title, body, href, action, image }) => (
            <article key={href} className="flex flex-col">
              <Link href={href} prefetch={false} aria-label={action} className="group mb-6 block overflow-hidden rounded-xl border border-white/15 bg-zinc-900">
                <Image src={image} alt={title} width={1440} height={900} sizes="(min-width: 1280px) 352px, (min-width: 768px) 30vw, 94vw" className="w-full motion-safe:transition-transform motion-safe:group-hover:scale-[1.03]" />
              </Link>
              <h2 className="flex items-center gap-3 text-xl font-semibold"><Icon aria-hidden size={21} className="text-[#ff893d]" />{title}</h2>
              <p className="mt-3 leading-relaxed text-zinc-400">{body}</p>
              <Link href={href} prefetch={false} className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 pt-5 font-medium text-[#ff893d] hover:underline">
                {action} <ArrowUpRight aria-hidden size={17} />
              </Link>
            </article>
          ))}
        </section>
        <footer className="flex flex-wrap items-center justify-between gap-5 py-12">
          <h2 className="text-2xl font-semibold">{en ? "Have a project in mind?" : "Έχετε μια ιδέα για το δικό σας site;"}</h2>
          <Link className="rounded-full bg-white px-6 py-3 font-semibold text-black hover:bg-zinc-200" href="/contact">{en ? "Discuss your project" : "Ας το συζητήσουμε"}</Link>
        </footer>
      </div>
    </main>
  )
}
