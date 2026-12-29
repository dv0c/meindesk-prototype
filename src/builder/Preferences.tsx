"use client"
import { useSyncExternalStore } from "react"
import { Languages, Sun, Moon, Monitor, Contrast, Check, ChevronDown } from "lucide-react"
import { useState } from "react"
import greek from "./el.json"

const key = "prototype:preferences"
const system = "(prefers-color-scheme: dark)"
let cached: string | undefined
function read() {
  if (cached !== undefined) return cached
  try {
    return localStorage.getItem(key) || "en:system"
  } catch {
    return "en:system"
  }
}
function subscribe(fn: () => void) {
  function sync() {
    cached = undefined
    fn()
  }
  window.addEventListener("storage", sync)
  window.addEventListener(key, fn)
  return () => {
    window.removeEventListener("storage", sync)
    window.removeEventListener(key, fn)
  }
}
export function savePreferences(lang: string, theme: string) {
  cached = lang + ":" + theme
  try {
    localStorage.setItem(key, cached)
  } catch {}
  window.dispatchEvent(new Event(key))
}
function watch(fn: () => void) {
  const media = matchMedia(system)
  media.addEventListener("change", fn)
  return () => media.removeEventListener("change", fn)
}
export function usePreferences() {
  const [lang, theme] = useSyncExternalStore(subscribe, read, () => "en:system").split(":")
  const dark = useSyncExternalStore(
    watch,
    () => matchMedia(system).matches,
    () => false,
  )
  return { lang, theme, dark: theme === "system" ? dark : theme === "dark" }
}
const translate = (text: string) =>
  Object.hasOwn(greek, text) ? greek[text as keyof typeof greek] : text
const identity = (text: string) => text
export function useText() {
  return useSyncExternalStore(subscribe, read, () => "en:system").startsWith("el:")
    ? translate
    : identity
}
export function Ui({ text }: { text: string }) {
  const t = useText()
  return <>{t(text)}</>
}
export function PreferenceControls() {
  const { lang, theme } = usePreferences()
  const t = useText()
  const [open, setOpen] = useState(false)
  return (
    <div className="ws-preferences">
      <button className="ws-language" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Languages />
        {t("Language")}
        <small>{lang === "el" ? "Ελληνικά" : "English"}</small>
        <ChevronDown />
      </button>
      {open && (
        <div className="ws-languages">
          {["en", "el"].map((code) => (
            <button
              key={code}
              lang={code}
              aria-pressed={lang === code}
              onClick={() => {
                savePreferences(code, theme)
                setOpen(false)
              }}
            >
              {code === "el" ? "Ελληνικά" : "English"}
              {lang === code && <Check />}
            </button>
          ))}
        </div>
      )}
      <div className="ws-layout-choice ws-theme">
        <Contrast />
        {t("Theme")}
        <div role="group" aria-label={t("Theme")}>
          {(
            [
              ["light", Sun, "Light"],
              ["dark", Moon, "Dark"],
              ["system", Monitor, "System"],
            ] as const
          ).map(([id, Icon, label]) => (
            <button
              key={id}
              title={t(label)}
              aria-label={t(label)}
              aria-pressed={theme === id}
              onClick={() => savePreferences(lang, id)}
            >
              <Icon />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
