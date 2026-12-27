import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ArrowRight, ChevronLeft, MousePointer2, Check, Minimize2, Maximize2 } from "lucide-react"
import { loadTour, recordTour } from "./tourClient"
import { dashboardGuide } from "./dashboardGuide"
import type { TourId } from "./tourProgress"
import { usePreferences } from "./Preferences"
import "./builder-tour.css"

import { studioGuide, type Step, type TourArea } from "./studioGuides"
function guide(el: boolean, local: boolean, owner: boolean): Step[] {
  const l = (en: string, gr: string) => (el ? gr : en)
  return [
    {
      target: "",
      title: l("Build your first website", "Φτιάξε το πρώτο σου site"),
      body: l(
        "Start with a homepage, a clear message and one button. This tour points to the real controls. Try them as you go, or just look around.",
        "Ξεκίνα με μια αρχική σελίδα, ένα ξεκάθαρο μήνυμα και ένα κουμπί. Η ξενάγηση δείχνει τα εργαλεία πάνω στον καμβά. Μπορείς να τα δοκιμάζεις σε κάθε βήμα.",
      ),
      task: l(
        "Only your own edits change the draft. Replay from Canvas → Website tour.",
        "Μόνο οι δικές σου αλλαγές επηρεάζουν το προσχέδιο. Επανάληψη από Canvas → Ξενάγηση.",
      ),
    },
    {
      target: ".ms-left",
      panel: "Pages",
      title: l("Plan the pages", "Οργάνωσε τις σελίδες"),
      body: l(
        "Pages lists your website’s screens. Start with Home. Use + next to Pages for a second page, such as Contact. Give it a short title so it fits the navigation.",
        "Στο Pages βλέπεις τις σελίδες του site. Ξεκίνα από τη Home. Με το + δίπλα στο Pages πρόσθεσε μια δεύτερη σελίδα, π.χ. Επικοινωνία. Δώσε σύντομο τίτλο για το μενού.",
      ),
      task: l("Choose the page you want to design.", "Επίλεξε τη σελίδα που θέλεις να σχεδιάσεις."),
    },
    {
      target: ".ms-left",
      panel: "Assets",
      title: l("Add a section", "Πρόσθεσε μια ενότητα"),
      body: l(
        "Find Section under Layout. Drag it onto the canvas. A section groups related content. Use Stack inside it to keep text and buttons in order as the screen narrows.",
        "Βρες το Section στο Layout και σύρε το στον καμβά. Η ενότητα κρατά μαζί τα σχετικά στοιχεία. Μέσα της βάλε ένα Stack για να μένουν σε σειρά το κείμενο και τα κουμπιά σε στενές οθόνες.",
      ),
      task: l(
        "Already using a template? Keep its first section and edit it instead.",
        "Αν ξεκίνησες με πρότυπο, μπορείς να επεξεργαστείς την πρώτη ενότητα που υπάρχει ήδη.",
      ),
    },
    {
      target: ".ms-center",
      title: l("Write the first headline", "Γράψε τον πρώτο τίτλο"),
      body: l(
        "Drag Heading from Assets into the section. Double-click the heading to write directly on the page. Say what you offer in one line.",
        "Σύρε ένα Heading από το Assets στην ενότητα. Κάνε διπλό κλικ στον τίτλο για να γράψεις πάνω στη σελίδα. Πες σε μία γραμμή τι προσφέρεις.",
      ),
      task: l(
        "Try “Small-group sailing trips in Milos”. Add a Text block below with a short description.",
        "Δοκίμασε «Ιστιοπλοΐα στη Μήλο για μικρές παρέες». Πρόσθεσε από κάτω ένα Text με σύντομη περιγραφή.",
      ),
    },
    {
      target: ".ms-right",
      title: l("Style the selected layer", "Ρύθμισε την εμφάνιση"),
      body: l(
        "Click your heading. The inspector changes with your selection. Adjust type size and color, then select the section and adjust padding to give the text room.",
        "Πάτησε τον τίτλο. Το δεξί πλαίσιο αλλάζει ανάλογα με την επιλογή σου. Ρύθμισε μέγεθος και χρώμα γραμμάτων. Μετά επίλεξε την ενότητα και άλλαξε το Padding για να αφήσεις χώρο γύρω από το κείμενο.",
      ),
      task: l(
        "Keep the title readable against its background. Undo reverses your last edit.",
        "Έλεγξε την αντίθεση με το φόντο. Με Undo αναιρείς την τελευταία αλλαγή.",
      ),
    },
    {
      target: ".ms-left",
      panel: "Assets",
      title: l("Give visitors a next step", "Δώσε στον επισκέπτη μια επιλογή"),
      body: l(
        "Add an Image from Assets and choose a file from Media Bucket. Add a Button below the description, double-click its label and write “Get in touch”.",
        "Πρόσθεσε Image από το Assets και διάλεξε αρχείο από το Media Bucket. Πρόσθεσε Button κάτω από την περιγραφή. Με διπλό κλικ γράψε «Επικοινωνία».",
      ),
      task: l(
        "Select the button and set its link in the inspector. Use the actual path of your contact page.",
        "Επίλεξε το κουμπί και όρισε τον σύνδεσμο στα δεξιά. Χρησιμοποίησε την πραγματική διαδρομή της σελίδας επικοινωνίας.",
      ),
    },
    {
      target: ".ms-left",
      panel: "Layers",
      title: l("Check the mobile layout", "Έλεγξε την προβολή στο κινητό"),
      body: l(
        "Layers shows which elements are nested in each section. Expand a row to select its children. Choose Phone, then Tablet, to check your layout on smaller screens.",
        "Στο Layers φαίνεται ποια στοιχεία ανήκουν σε κάθε ενότητα. Άνοιξε μια γραμμή για να επιλέξεις τα περιεχόμενά της. Πάτησε Phone και μετά Tablet για να ελέγξεις τα μικρότερα πλάτη.",
      ),
      task: l(
        "Look for clipped text and buttons that overflow. Choose Desktop to return.",
        "Έλεγξε αν κόβονται κείμενα ή κουμπιά. Επίλεξε Desktop για να επιστρέψεις.",
      ),
    },
    {
      target: ".ms-tools",
      title: l("Move around the canvas", "Περιηγήσου στον καμβά"),
      body: l(
        "Hold Space and drag to pan. Use the zoom menu to fit the page. Focus mode hides the other breakpoints while you work.",
        "Κράτησε Space και σύρε για να μετακινηθείς. Από το zoom επίλεξε Fit για να χωρέσει η σελίδα. Το Focus mode κρύβει τα άλλα μεγέθη οθόνης όσο δουλεύεις.",
      ),
      task: l(
        "Switch back to Select before editing a layer.",
        "Επίστρεψε στο Select πριν επεξεργαστείς ένα στοιχείο.",
      ),
    },
    {
      target: ".studio-preview",
      title: l("Test the visitor experience", "Δοκίμασε τη σελίδα"),
      body: l(
        "Open Preview to use the page like a visitor. Follow your button, check the navigation and scroll to the footer. Close Preview to return to this tour.",
        "Άνοιξε το Preview για να δεις τη σελίδα ως επισκέπτης. Δοκίμασε το κουμπί, το μενού και το υποσέλιδο. Κλείσε την προεπισκόπηση για να επιστρέψεις στην ξενάγηση.",
      ),
      task: l(
        "Preview shows the draft without publishing it.",
        "Η προεπισκόπηση δείχνει το προσχέδιο χωρίς δημοσίευση.",
      ),
    },
    {
      target: ".fr-menu summary",
      title: l("Save your draft", "Αποθήκευσε το προσχέδιο"),
      body: l(
        "Open Canvas and choose Save, or press Ctrl / ⌘ + S. Check the save status before leaving.",
        "Άνοιξε το Canvas και επίλεξε Save ή πάτησε Ctrl / ⌘ + S. Έλεγξε την κατάσταση αποθήκευσης πριν φύγεις.",
      ),
      task: local
        ? l(
            "This demo saves only in this browser.",
            "Η δοκιμή αποθηκεύεται μόνο σε αυτόν τον browser.",
          )
        : l(
            "Canvas → Version history lets you inspect earlier versions.",
            "Από Canvas → Version history βλέπεις τις προηγούμενες εκδόσεις.",
          ),
    },
    {
      target: '.ms-top [aria-label="Publish"]',
      title: l("Ready to go live?", "Έτοιμο για δημοσίευση;"),
      body: local
        ? l(
            "This demo stays local. Create a website in Dashboard to publish a real project.",
            "Η δοκιμή μένει τοπικά. Δημιούργησε ιστότοπο από το Dashboard για να δημοσιεύσεις πραγματικό project.",
          )
        : owner
          ? l(
              "Open Publish, review the changed pages and include any new link destinations. Confirm only when everything is ready.",
              "Άνοιξε το Publish, έλεγξε τις αλλαγές και συμπερίλαβε τις νέες σελίδες στις οποίες οδηγούν οι σύνδεσμοι. Επιβεβαίωσε μόνο όταν είσαι έτοιμος.",
            )
          : l(
              "Share the saved draft with your website owner. Only the owner can publish changes.",
              "Ζήτησε από τον ιδιοκτήτη να ελέγξει το προσχέδιο. Μόνο εκείνος μπορεί να δημοσιεύσει τις αλλαγές.",
            ),
      task: l(
        "Finish closes this guide. It never publishes your work.",
        "Η ολοκλήρωση κλείνει μόνο την ξενάγηση. Δεν δημοσιεύει το site.",
      ),
    },
  ]
}

export function StudioGuide({
  area,
  local = false,
  owner,
  paused,
  replay,
}: {
  area: Exclude<TourArea, "builder">
  local?: boolean
  owner: boolean
  paused: boolean
  replay: number
}) {
  const [step, setStep] = useState<number | null>(null)
  const previous = useRef(replay)
  useEffect(() => {
    if (previous.current !== replay) {
      previous.current = replay
      setStep(0)
    }
  }, [replay])
  return <BuilderTour key={replay} {...{ area, local, owner, paused, step, setStep }} />
}

export function BuilderTour({
  area = "builder",
  step,
  setStep,
  local,
  owner,
  panel,
  paused,
  phone,
  device,
  preview,
  setup,
  existing = false,
}: {
  setup?: () => void
  existing?: boolean
  area?: TourArea
  step: number | null
  setStep: (step: number) => void
  local: boolean
  owner: boolean
  panel?: (name: string) => void
  paused: boolean
  phone?: () => void
  device?: string
  preview?: () => void
}) {
  const el = usePreferences().lang === "el"
  const steps =
    area === "dashboard"
      ? dashboardGuide(el, existing)
      : area === "builder"
        ? guide(el, local, owner)
        : studioGuide(area, el, local, owner)
  const key: TourId =
    local && area === "builder"
      ? "demo-builder"
      : local && area === "article"
        ? "demo-article"
        : area
  const [mini, fold] = useState(false)
  const [ready, show] = useState(false)
  const card = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const current = steps[step ?? -1]
  useEffect(() => {
    if (step !== null || paused) return
    let cancelled = false
    loadTour(key)
      .then((progress) => {
        if (cancelled || (progress && progress.state !== "active")) return
        const index = progress && steps[progress.step] ? progress.step : 0
        if (steps[index].panel) panel?.(steps[index].panel!)
        setStep(index)
      })
      .catch(() => {
        /* Keep the workspace usable if account storage is offline. */
      })
    return () => {
      cancelled = true
    }
  }, [key, step, paused, setStep])
  useEffect(() => {
    if (!current || paused || ready) return
    const timer = setInterval(() => {
      if (document.querySelector(".pt-loading")) return
      if (
        area === "article" &&
        !document
          .querySelector<HTMLIFrameElement>(".article-host iframe")
          ?.contentDocument?.querySelector(".top")
      )
        return
      clearInterval(timer)
      show(true)
    }, 80)
    return () => clearInterval(timer)
  }, [!!current, paused, ready])
  function finish(skipped = true) {
    void recordTour(key, step ?? 0, skipped ? "skipped" : "completed", el)
    setStep(-1)
    fold(false)
  }
  useEffect(() => {
    if (!current || paused) return
    const escape = (event: KeyboardEvent) => {
      if (
        event.key !== "Escape" ||
        document.querySelector("dialog[open],details[open]") ||
        (event.target as Element)?.closest?.("input,textarea,[contenteditable]")
      )
        return
      event.stopPropagation()
      finish()
    }
    window.addEventListener("keydown", escape, true)
    return () => window.removeEventListener("keydown", escape, true)
  }, [step, paused, key])
  useLayoutEffect(() => {
    if (!ready || !current || paused || !card.current) return
    const box = card.current
    const focus = ring.current!
    const frame =
      area === "article" ? document.querySelector<HTMLIFrameElement>(".article-host iframe") : null
    const root = frame?.contentDocument || document
    const target = current.target
      ? root.querySelector<HTMLElement>((area === "builder" ? ".ms.fr " : "") + current.target)
      : null
    if (area !== "builder" && target && !mini)
      target.scrollIntoView({ block: "nearest", inline: "nearest" })
    function escapeFrame(e: KeyboardEvent) {
      if (
        e.key === "Escape" &&
        !root.querySelector(".components-modal__frame,.components-popover") &&
        !(e.target as Element)?.closest?.("input,textarea,[contenteditable]")
      )
        finish()
    }
    frame?.contentDocument?.addEventListener("keydown", escapeFrame)
    function position() {
      const rect = target?.getBoundingClientRect()
      const origin = frame?.getBoundingClientRect()
      const r =
        rect &&
        new DOMRect(
          rect.left + (origin?.left || 0),
          rect.top + (origin?.top || 0),
          rect.width,
          rect.height,
        )
      const { innerWidth: w, innerHeight: h } = window
      const width = box.offsetWidth,
        height = box.offsetHeight
      let x = (w - width) / 2,
        y = (h - height) / 2
      focus.hidden = true
      if (mini) {
        x = w - width - 16
        y = h - height - 78
      } else if (r && r.width > 0 && r.height > 0) {
        focus.hidden = false
        Object.assign(focus.style, {
          left: r.left + "px",
          top: r.top + "px",
          width: r.width + "px",
          height: r.height + "px",
        })
        if (current.target === ".fr-menu summary" && w > width + 310) {
          x = 280
          y = r.bottom + 20
        } else if (r.bottom + height + 24 < h) {
          y = r.bottom + 14
          x = r.left + (r.width - width) / 2
        } else if (r.top > height + 24) {
          y = r.top - height - 14
          x = r.left + (r.width - width) / 2
        } else if (r.right + width + 28 < w) x = r.right + 14
        else if (r.left > width + 28) x = r.left - width - 14
        else y = h - height - 80
      }
      box.style.left = Math.max(12, Math.min(w - width - 12, x)) + "px"
      box.style.top = Math.max(12, Math.min(h - height - 12, y)) + "px"
    }
    const observer = new ResizeObserver(position)
    observer.observe(box)
    if (target) observer.observe(target)
    position()
    window.addEventListener("resize", position)
    root.addEventListener("scroll", position, true)
    return () => {
      observer.disconnect()
      root.removeEventListener("scroll", position, true)
      frame?.contentDocument?.removeEventListener("keydown", escapeFrame)
      window.removeEventListener("resize", position)
    }
  }, [step, ready, mini, paused, el])
  if (!ready || !current || paused || step === null) return null
  function go(index: number) {
    if (index === steps.length) return finish(false)
    const name = steps[index].panel
    if (name) panel?.(name)
    void recordTour(key, index, "active", el)
    setStep(index)
  }
  return createPortal(
    <>
      <div ref={ring} hidden className="bt-ring" />
      <div
        ref={card}
        className="bt-card"
        role="region"
        aria-label={el ? "Ξενάγηση" : area === "builder" ? "Website tour" : area + " tour"}
        lang={el ? "el" : "en"}
        data-mini={mini}
      >
        <header>
          <MousePointer2 size={16} />
          <span>
            {step + 1} / {steps.length}
          </span>
          <button onClick={() => finish()}>{el ? "Παράλειψη" : "Skip"}</button>
          <button
            aria-label={mini ? (el ? "Άνοιγμα" : "Expand") : el ? "Ελαχιστοποίηση" : "Minimize"}
            onClick={() => fold(!mini)}
          >
            {mini ? <Maximize2 size={15} /> : <Minimize2 size={15} />}
          </button>
        </header>
        {!mini && (
          <>
            <div className="bt-progress">
              <i style={{ width: ((step + 1) * 100) / steps.length + "%" }} />
            </div>
            <div key={step} aria-live="polite" className="bt-copy">
              <h2>{current.title}</h2>
              <p>{current.body}</p>
              <small>{current.task}</small>
              {setup && step === steps.length - 1 && (
                <button className="bt-try" onClick={setup}>
                  {el ? "Άνοιγμα οδηγού δημιουργίας" : "Open website setup"}{" "}
                  <ArrowRight size={14} />
                </button>
              )}
              {current.open && (
                <button
                  className="bt-try"
                  onClick={() => document.querySelector<HTMLButtonElement>(current.target)?.click()}
                >
                  {el ? "Άνοιγμα καρτέλας" : "Open tab"} <ArrowRight size={14} />
                </button>
              )}
              {(current.target === ".studio-preview" ||
                (area === "article" && current.target === '[aria-label="Preview"]')) && (
                <button
                  className="bt-try"
                  onClick={
                    preview ||
                    (() =>
                      document
                        .querySelector<HTMLIFrameElement>(".article-host iframe")
                        ?.contentDocument?.querySelector<HTMLButtonElement>(current.target)
                        ?.click())
                  }
                >
                  {el ? "Άνοιγμα προεπισκόπησης" : "Open preview"} <ArrowRight size={14} />
                </button>
              )}
              {current.panel === "Layers" && (
                <button className="bt-try" onClick={phone}>
                  {device === "phone"
                    ? el
                      ? "Επιστροφή σε Desktop"
                      : "Return to desktop"
                    : el
                      ? "Δοκιμή σε Phone"
                      : "Try phone layout"}{" "}
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
            <footer>
              {step > 0 && (
                <button onClick={() => go(step - 1)}>
                  <ChevronLeft size={15} />
                  {el ? "Πίσω" : "Back"}
                </button>
              )}
              <button onClick={() => go(step + 1)}>
                {step === 0
                  ? el
                    ? "Ξεκίνα"
                    : "Start tour"
                  : step === steps.length - 1
                    ? el
                      ? "Ολοκλήρωση"
                      : "Finish"
                    : el
                      ? "Επόμενο"
                      : "Next"}
                {step === steps.length - 1 ? <Check size={16} /> : <ArrowRight size={16} />}
              </button>
            </footer>
          </>
        )}
      </div>
    </>,
    document.body,
  )
}
