/**
 * Capture desktop screenshots for MEINDESK Studio homepage.
 * Usage: npx tsx scripts/capture-studio-screens.ts
 */
import fs from "node:fs"
import path from "node:path"
import puppeteer from "puppeteer"

const ROOT = path.join(process.cwd(), "public/studio")

const WORK = [
  { id: "greece-tours", url: "https://greece-tours.efindly.gr/en/" },
  { id: "sophia-platanisioti", url: "https://sophiaplatanisioti.gr" },
  { id: "efindly", url: "https://efindly.gr" },
  { id: "lifesquare", url: "https://lifesquare.gr" },
  { id: "data-base", url: "https://data-base.gr" },
]

const DEMOS = [
  "katalyma",
  "ktiniatreio",
  "kommotirio",
  "taverna",
  "enoikiasi-autokiniton",
  "choros-gamou",
  "odontiatreio",
  "asfalistiko",
  "pilates",
  "synergeio",
  "metallika-ktiria",
  "farmakeio",
]

const COOKIE_BUTTON_TEXTS = [
  "Accept all",
  "Accept All",
  "Accept cookies",
  "Accept",
  "Αποδοχή όλων",
  "Αποδοχή",
  "Αποδοχη",
  "I agree",
  "Agree",
  "Allow all",
  "Allow All",
  "Got it",
  "Συμφωνώ",
  "Εντάξει",
]

/** Pre-accept known consent keys so sites stay on the homepage. */
const CONSENT_BOOTSTRAP = `
  try {
    localStorage.setItem("efindly_cookie_consent", JSON.stringify({ necessary: true, analytics: true, accepted: true, ts: Date.now() }));
    localStorage.setItem("cookie_consent", "accepted");
    localStorage.setItem("cookiesAccepted", "true");
    localStorage.setItem("cookieConsent", "true");
    localStorage.setItem("ls_cookie_consent", "accepted");
    localStorage.setItem("lifesquare_cookie_consent", "accepted");
    document.cookie = "cookie_consent=1; path=/; max-age=31536000; SameSite=Lax";
    document.cookie = "cookies_accepted=1; path=/; max-age=31536000; SameSite=Lax";
  } catch (_) {}
`

const HIDE_OVERLAY_CSS = `
  [id*="cookie" i],
  [class*="cookie" i],
  [id*="consent" i],
  [class*="consent" i],
  [id*="Cookie" i],
  [class*="Cookie" i],
  [class*="gdpr" i],
  [id*="gdpr" i],
  [class*="cc-banner" i],
  [class*="cc-window" i],
  [id*="onetrust" i],
  [class*="onetrust" i],
  [id*="CybotCookiebot" i],
  [class*="osano" i],
  [id*="hs-eu" i],
  [class*="cky-" i],
  [class*="termly-" i],
  [id*="termly" i],
  [aria-label*="cookie" i],
  [aria-label*="consent" i],
  iframe[title*="chat" i],
  iframe[id*="chat" i],
  iframe[src*="tawk" i],
  iframe[src*="intercom" i],
  iframe[src*="crisp" i],
  iframe[src*="tidio" i],
  iframe[src*="hubspot" i],
  [class*="tawk" i],
  [id*="tawk" i],
  [class*="intercom" i],
  [id*="intercom" i],
  [class*="crisp" i],
  [id*="crisp" i],
  [class*="tidio" i],
  [id*="tidio" i],
  [class*="chat-widget" i],
  [class*="chat-bubble" i],
  [class*="ChatWidget" i],
  [id*="chat-widget" i],
  [class*="launcher" i][class*="chat" i],
  #fb-root,
  .fb_dialog {
    display: none !important;
    visibility: hidden !important;
    opacity: 0 !important;
    pointer-events: none !important;
  }
`

async function dismissOverlays(
  page: Awaited<ReturnType<Awaited<ReturnType<typeof puppeteer.launch>>["newPage"]>>
) {
  await page.evaluate(CONSENT_BOOTSTRAP).catch(() => {})
  await page.addStyleTag({ content: HIDE_OVERLAY_CSS }).catch(() => {})

  await page.evaluate(`(() => {
    const texts = ${JSON.stringify(COOKIE_BUTTON_TEXTS)};
    const normalize = (s) => s.replace(/\\s+/g, " ").trim().toLowerCase();
    const wanted = texts.map(normalize);
    const isPolicyLink = (el) => {
      const href = (el.getAttribute("href") || "").toLowerCase();
      return /cookie|privacy|policy|legal|terms|gdpr/.test(href);
    };
    const candidates = Array.from(
      document.querySelectorAll(
        "button, a, [role='button'], input[type='button'], input[type='submit']"
      )
    );
    for (const el of candidates) {
      if (isPolicyLink(el)) continue;
      const label = normalize(
        (el.innerText || "") +
          " " +
          (el.getAttribute("aria-label") || "") +
          " " +
          (el.value || "")
      );
      if (!label) continue;
      // Prefer exact / starts-with match so we don't click "Cookie Policy" links
      if (wanted.some((t) => label === t || label.startsWith(t + " ") || label.startsWith(t))) {
        try { el.click(); } catch (_) {}
      }
    }
  })()`)

  await new Promise((r) => setTimeout(r, 400))
  await page.addStyleTag({ content: HIDE_OVERLAY_CSS }).catch(() => {})
}

function isLegalPage(url: string) {
  return /cookie|privacy|policy|legal|terms|gdpr/i.test(url)
}

async function capture(
  page: Awaited<ReturnType<Awaited<ReturnType<typeof puppeteer.launch>>["newPage"]>>,
  url: string,
  outPath: string,
  fullPage = false
) {
  try {
    await page.goto(url, { waitUntil: "networkidle2", timeout: 45000 })
    await new Promise((r) => setTimeout(r, 1200))
    await dismissOverlays(page)

    // If dismiss clicked a policy link, bounce back to the intended homepage
    if (isLegalPage(page.url()) && !isLegalPage(url)) {
      await page.goto(url, { waitUntil: "networkidle2", timeout: 45000 })
      await new Promise((r) => setTimeout(r, 1000))
      await dismissOverlays(page)
    }

    await new Promise((r) => setTimeout(r, 600))
    await page.screenshot({
      // Puppeteer path typing is stricter than Node string paths
      path: outPath as `${string}.jpeg`,
      type: "jpeg",
      quality: 82,
      fullPage,
    })
    console.log("OK", outPath, "→", page.url())
  } catch (err) {
    console.error("FAIL", url, err)
  }
}

async function main() {
  fs.mkdirSync(path.join(ROOT, "work"), { recursive: true })
  fs.mkdirSync(path.join(ROOT, "demos"), { recursive: true })

  // Remove obsolete greece-athens captures if present
  for (const name of [
    "greece-athens-transfers.jpg",
    "greece-athens-transfers-full.jpg",
  ]) {
    const p = path.join(ROOT, "work", name)
    if (fs.existsSync(p)) fs.unlinkSync(p)
  }

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  })
  const page = await browser.newPage()
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })

  // Skip Studio cinematic intro if we ever capture meindesk.gr homepage
  await page.evaluateOnNewDocument(() => {
    try {
      sessionStorage.setItem("meindesk-studio-intro-seen", "1")
      localStorage.setItem(
        "efindly_cookie_consent",
        JSON.stringify({ necessary: true, analytics: true, accepted: true, ts: Date.now() })
      )
      localStorage.setItem("cookie_consent", "accepted")
      localStorage.setItem("cookiesAccepted", "true")
      localStorage.setItem("cookieConsent", "true")
      localStorage.setItem("ls_cookie_consent", "accepted")
      localStorage.setItem("lifesquare_cookie_consent", "accepted")
    } catch {
      /* ignore */
    }
  })

  const only = process.argv.slice(2)
  const workItems = only.length
    ? WORK.filter((item) => only.includes(item.id))
    : WORK
  const captureDemos = only.length === 0

  for (const item of workItems) {
    await capture(page, item.url, path.join(ROOT, "work", `${item.id}.jpg`), false)
    await capture(page, item.url, path.join(ROOT, "work", `${item.id}-full.jpg`), true)
  }

  if (captureDemos) {
    for (const slug of DEMOS) {
      const url = `https://demo.meindesk.gr/${slug}/`
      await capture(page, url, path.join(ROOT, "demos", `${slug}.jpg`), false)
      await capture(page, url, path.join(ROOT, "demos", `${slug}-full.jpg`), true)
    }
  }

  await browser.close()
  console.log("Done.")
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
