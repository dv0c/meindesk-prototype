"use client"
import {Ui,useText} from "@/builder/Preferences"


import { toast } from "sonner"
import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import { changePassword, completeProfile } from "@/lib/actions/user-actions"
import { DeveloperModeToggle } from "./DeveloperModeToggle"
import { Tutorials, type TutorialProps } from "./Tutorials"
import { GraduationCap, UserRound, KeyRound, Code2 } from "lucide-react"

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
  const t=useText()
  const router = useRouter()
  const { update } = useSession()
  const selected = useSearchParams().get("tab")
  const tab = selected === "Tutorials" || selected === "Developer" || selected === "Security" ? selected : "Profile"
  function view(next: string) {
    window.history.pushState(
      null,
      "",
      next === "Profile" ? "/dashboard/account" : "/dashboard/account?tab=" + next,
    )
  }
  const [busy, wait] = useState(false)
  const [message, show] = useState<{ error?: string }>({})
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
        toast.success("Profile saved")
      } else {
        const newPassword = String(data.get("newPassword"))
        if (newPassword !== data.get("confirm"))
          return show({ error: "The new passwords do not match." })
        const result = await changePassword(data)
        if (result.error) return show({ error: result.error })
        form.reset()
        toast.success("Password changed")
      }
    } catch {
      show({ error: "Could not save your changes. Try again." })
    } finally {
      wait(false)
    }
  }
  return (
    <div className="ws-settings ws-profile">
      <h1><Ui text="Account settings" /></h1>
      <nav aria-label="Account settings">
        {[
          { label: "Profile", Icon: UserRound },
          { label: "Security", Icon: KeyRound },
          { label: "Tutorials", Icon: GraduationCap },
          { label: "Developer", Icon: Code2 },
        ].map(({ label, Icon }) => (
          <button
            key={label}
            disabled={busy}
            aria-pressed={tab === label}
            onClick={() => {
              view(label)
              show({})
            }}
          >
            <Icon />
            {t(label)}
          </button>
        ))}
      </nav>
      <section key={tab}>
        {tab === "Tutorials" ? <Tutorials progress={user.progress} sites={user.sites}/> : tab === "Developer" ? (
          <div className="ws-settings-card">
            <DeveloperModeToggle initialValue={user.developer} />
          </div>
        ) : (
          <form className="ws-settings-card" onSubmit={submit} onInput={() => show({})}>
            {tab === "Profile" ? (
              <>
                <div className="ws-person">
                  <span>{original.name.slice(0, 1).toUpperCase()}</span>
                  <div>
                    <h3>{original.name}</h3>
                    <small><Ui text="Member since" /> {user.joined}</small>
                  </div>
                </div>
                <label>
                  <Ui text="Display name" />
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
                  <Ui text="Username" />
                  <input
                    name="username"
                    autoComplete="username"
                    required
                    pattern="[a-zA-Z0-9_\-]{3,40}"
                    title="3–40 letters, numbers, underscores or hyphens"
                    value={username}
                    onChange={(e) => handle(e.target.value)}
                  />
                </label>
                <div>
                  <h3><Ui text="Sign-in email" /></h3>
                  <p>{user.email}</p>
                </div>
              </>
            ) : (
              <>
                <div>
                  <h3><Ui text="Sign-in methods" /></h3>
                  <p>
                    {[...(user.password ? ["Email and password"] : []), ...user.providers].join(
                      " · ",
                    ) || "External sign-in"}
                  </p>
                </div>
                {user.password ? (
                  <>
                    <label>
                      <Ui text="Current password" />
                      <input
                        name="currentPassword"
                        type="password"
                        autoComplete="current-password"
                        required
                      />
                    </label>
                    <label>
                      <Ui text="New password" />
                      <input
                        name="newPassword"
                        autoComplete="new-password"
                        type="password"
                        placeholder="At least 8 characters"
                        minLength={8}
                        required
                      />
                    </label>
                    <label>
                      <Ui text="Confirm new password" />
                      <input name="confirm" type="password" autoComplete="new-password" required />
                    </label>
                  </>
                ) : (
                  <p><Ui text="Manage your password with your sign-in provider." /></p>
                )}
              </>
            )}
            {message.error && <p role="alert">{message.error}</p>}
            {(tab === "Profile" || user.password) && (
              <footer>
                {tab === "Profile" && changed && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      rename(original.name)
                      handle(original.username)
                      show({})
                    }}
                  >
                    <Ui text="Discard changes" />
                  </button>
                )}
                <button className="ws-save" disabled={busy || (tab === "Profile" && !changed)}>
                  {t(busy ? "Saving…" : tab === "Profile" ? "Save profile" : "Change password")}
                </button>
              </footer>
            )}
          </form>
        )}
      </section>
    </div>
  )
}
