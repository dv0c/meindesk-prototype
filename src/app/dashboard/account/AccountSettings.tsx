"use client"
import { useText, usePreferences, savePreferences } from "@/builder/Preferences"

import { toast } from "sonner"
import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import { changePassword, completeProfile } from "@/lib/actions/user-actions"
import { DeveloperModeToggle } from "./DeveloperModeToggle"
import { Tutorials, type TutorialProps } from "./Tutorials"
import { SiteIcon } from "@/builder/SiteIcon"
import "./account.css"
import {
  GraduationCap,
  UserRound,
  KeyRound,
  Code2,
  Globe,
  Check,
  ChevronRight,
  Search,
  LockKeyhole,
  CalendarDays,
  Palette,
  ShieldCheck,
  AtSign,
  Mail,
} from "lucide-react"

type Props = TutorialProps & {
  name: string
  username: string
  email: string
  joined: string
  password: boolean
  providers: string[]
  developer: boolean
}
export default function AccountSettings(user: Props) {
  const t = useText()
  const router = useRouter()
  const { update } = useSession()
  const selected = useSearchParams().get("tab")
  const tab = tabs.find(([key]) => key === selected)?.[0] ?? "Profile"
  const { lang } = usePreferences()
  function view(next: string) {
    window.history.pushState(
      null,
      "",
      next === "Profile" ? "/dashboard/account" : "/dashboard/account?tab=" + next,
    )
  }
  const [busy, wait] = useState(false)
  const [message, setMessage] = useState<{ error?: string; section?: string }>({})
  const show = (event: { error?: string }) => setMessage({ ...event, section: tab })
  const [name, rename] = useState(user.name)
  const [username, handle] = useState(user.username)
  const [original, remember] = useState({ name, username })
  const changed = name.trim() !== original.name || username.trim() !== original.username
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    if (busy) return
    show({})
    wait(true)
    try {
      if (tab === "Profile") {
        const next = { name: name.trim(), username: username.trim() }
        data.set("name", next.name)
        data.set("username", next.username)
        const result = await completeProfile(data)
        if (result.error) return show({ error: result.error })
        remember(next)
        rename(next.name)
        handle(next.username)
        await update({})
        router.refresh()
        toast.success(t("Profile saved"))
      } else {
        const newPassword = String(data.get("newPassword"))
        if (newPassword !== data.get("confirm"))
          return show({ error: "The new passwords do not match." })
        const result = await changePassword(data)
        if (result.error) return show({ error: result.error })
        form.reset()
        toast.success(t("Password changed"))
      }
    } catch {
      show({ error: "Could not save your changes. Try again." })
    } finally {
      wait(false)
    }
  }
  const profile = tab === "Profile"
  const initials = original.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
  const date = new Intl.DateTimeFormat(lang === "el" ? "el-GR" : "en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(user.joined))
  return (
    <div className="ws-profile ac">
      <h1>{t("Account settings")}</h1>
      <header className="ac-identity">
        <span aria-hidden="true">{initials}</span>
        <div>
          <strong>{original.name}</strong>
          <p>{user.email}</p>
        </div>
        <small>
          <CalendarDays size={15} />
          {t("Member since")} {date}
        </small>
      </header>
      <nav aria-label={t("Account settings")}>
        {tabs.map(([key, label, Icon]) => (
          <button
            key={key}
            disabled={busy}
            aria-pressed={tab === key}
            onClick={() => {
              if (key !== tab) {
                view(key)
                show({})
              }
            }}
          >
            <Icon size={16} />
            {t(label)}
          </button>
        ))}
      </nav>
      <div key={tab} className="ac-body">
        {tab === "Tutorials" ? (
          <div className="ac-card">
            <Tutorials progress={user.progress} sites={user.sites} />
          </div>
        ) : tab === "Developer" ? (
          <div className="ac-card ac-dev">
            <DeveloperModeToggle initialValue={user.developer} />
          </div>
        ) : tab === "Access" ? (
          <Access sites={user.sites} />
        ) : (
          <div className="ac-grid">
            {(profile || user.password) && (
              <form className="ac-card" onSubmit={submit} onInput={() => show({})}>
                <h2>
                  {profile ? <UserRound /> : <KeyRound />}
                  {t(profile ? "Account information" : "Change password")}
                </h2>
                <fieldset disabled={busy}>
                  {profile ? (
                    <>
                      <label>
                        {t("Display name")}
                        <input
                          name="name"
                          autoComplete="name"
                          required
                          minLength={2}
                          maxLength={70}
                          value={name}
                          onChange={(e) => rename(e.target.value)}
                        />
                      </label>
                      <label>
                        {t("Username")}
                        <span className="ac-field">
                          <AtSign size={16} />
                          <input
                            name="username"
                            autoComplete="username"
                            required
                            pattern="[a-zA-Z0-9_\-]{3,40}"
                            maxLength={40}
                            title={t("3–40 letters, numbers, underscores or hyphens")}
                            value={username}
                            onChange={(e) => handle(e.target.value)}
                          />
                        </span>
                      </label>
                      <label>
                        {t("Sign-in email")}
                        <span className="ac-field">
                          <Mail size={16} />
                          <input readOnly value={user.email} />
                          <LockKeyhole size={15} />
                        </span>
                      </label>
                    </>
                  ) : (
                    <>
                      <label>
                        {t("Current password")}
                        <input
                          name="currentPassword"
                          type="password"
                          autoComplete="current-password"
                          required
                        />
                      </label>
                      <label>
                        {t("New password")}
                        <input
                          name="newPassword"
                          autoComplete="new-password"
                          type="password"
                          placeholder={t("At least 8 characters")}
                          minLength={8}
                          required
                        />
                      </label>
                      <label>
                        {t("Confirm new password")}
                        <input name="confirm" type="password" autoComplete="new-password" required />
                      </label>
                    </>
                  )}
                </fieldset>
                {message.section === tab && message.error && <p role="alert">{t(message.error)}</p>}
                <footer>
                  {profile && changed && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        rename(original.name)
                        handle(original.username)
                        show({})
                      }}
                    >
                      {t("Discard changes")}
                    </button>
                  )}
                  <button className="ws-save" disabled={busy || (profile && !changed)}>
                    {t(busy ? "Saving…" : profile ? "Save profile" : "Change password")}
                  </button>
                </footer>
              </form>
            )}
            {profile ? (
              <Appearance />
            ) : (
              <div className="ac-card">
                <h2>
                  <ShieldCheck />
                  {t("Sign-in methods")}
                </h2>
                {[...new Set([...(user.password ? ["Email and password"] : []), ...user.providers])].map(
                  (provider) => (
                    <p className="ac-provider" key={provider}>
                      <Check size={16} />
                      {t(provider)}
                    </p>
                  ),
                )}
                {!user.password && <p>{t("Manage your password with your sign-in provider.")}</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

const tabs = [
  ["Profile", "Profile", UserRound],
  ["Security", "Security", KeyRound],
  ["Developer", "Developer", Code2],
  ["Tutorials", "Tutorials", GraduationCap],
  ["Access", "Website access", Globe],
] as const

function Appearance() {
  const t = useText(),
    { lang, theme } = usePreferences()
  return (
    <div className="ac-card">
      <h2>
        <Palette />
        {t("Appearance")}
      </h2>
      <h3>{t("Theme")}</h3>
      <div className="ac-themes ws-theme">
        <div role="group" aria-label={t("Theme")}>
          {["Light", "Dark", "System"].map((label) => {
            const mode = label.toLowerCase()
            return (
              <button
                key={mode}
                aria-pressed={theme === mode}
                onClick={() => savePreferences(lang, mode)}
              >
                <span data-theme={mode} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                {t(label)}
              </button>
            )
          })}
        </div>
      </div>
      <h3>{t("Language")}</h3>
      <div className="ac-langs" role="group" aria-label={t("Language")}>
        {["en", "el"].map((code) => (
          <button
            key={code}
            lang={code}
            aria-pressed={code === lang}
            onClick={() => savePreferences(code, theme)}
          >
            {code === "el" ? "Ελληνικά" : "English"}
            {lang === code && <Check size={14} />}
          </button>
        ))}
      </div>
      <p>{t("Saved automatically in this browser.")}</p>
    </div>
  )
}

function Access({ sites }: { sites: (TutorialProps["sites"][number] & { favicon?: string })[] }) {
  const t = useText()
  const [query, search] = useState("")
  const results = sites.filter((site) => site.title.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <div className="ac-card ac-access">
      <h2>
        <Globe />
        {t("Website access")} · {sites.length}
      </h2>
      <span className="ac-field">
        <Search size={16} />
        <input
          type="search"
          aria-label={t("Search websites")}
          placeholder={t("Search websites")}
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </span>
      {results.map((site) => (
        <a href={"/dashboard/" + site.id} key={site.id}>
          <SiteIcon src={site.favicon}>
            <Globe size={18} />
          </SiteIcon>
          <strong>{site.title}</strong>
          <small>{t(site.owner ? "Owner" : "Member")}</small>
          <ChevronRight size={16} />
        </a>
      ))}
      {!results.length && <p role="status">{t("No websites found")}</p>}
    </div>
  )
}
