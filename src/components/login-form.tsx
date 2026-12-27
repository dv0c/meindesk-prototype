"use client"

import { useState, type FormEvent } from "react"
import { Eye, EyeOff, LoaderCircle } from "lucide-react"
import { signIn, getSession } from "next-auth/react"
import { notifyCmsEmbedAuthenticated } from "@/lib/embed/cms-parent-message"
import { signup } from "@/lib/actions/authentication/register-actions"

async function requestEmbedStorageAccess(): Promise<void> {
  if (typeof document === "undefined") return
  if (window.self === window.top) return

  const doc = document as Document & {
    requestStorageAccess?: () => Promise<void>
    hasStorageAccess?: () => Promise<boolean>
  }

  try {
    if (doc.hasStorageAccess) {
      const has = await doc.hasStorageAccess()
      if (has) return
    }
    if (doc.requestStorageAccess) {
      await doc.requestStorageAccess()
    }
  } catch {
    /* user denied or API unavailable */
  }
}

type Props = {
  callbackUrl: string
  register: boolean
  embed: boolean
  authError: boolean
  google: boolean
  github: boolean
}
export function LoginForm({ register, callbackUrl, embed, authError, google, github }: Props) {
  const [busy, setBusy] = useState(false)
  const [visible, show] = useState(false)
  const [error, warn] = useState(authError ? "Sign-in failed. Try another method." : "")
  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    warn("")
    setBusy(true)
    let created = false
    try {
      await requestEmbedStorageAccess()
      if (register) {
        const result = await signup(data)
        if (result.error) {
          warn(result.error)
          return
        }
        created = true
      }
      const result = await signIn("credentials", {
        email: String(data.get("email")).trim(),
        password: data.get("password"),
        redirect: false,
        callbackUrl,
      })
      if (!result?.ok || result.error) {
        warn(
          created
            ? "Your account is ready. Sign in to continue."
            : "Check your email and password and try again.",
        )
        return
      }
      if (!(await getSession())?.user) {
        warn("Allow cookies for this site or open the sign-in page in a new tab.")
        return
      }
      notifyCmsEmbedAuthenticated()
      window.location.assign(callbackUrl)
    } catch {
      warn(
        created
          ? "Your account is ready. Sign in to continue."
          : "Unable to connect. Please try again.",
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={authenticate}>
      {register && (
        <div className="pa-pair">
          <label>
            Full name
            <input name="name" autoComplete="name" placeholder="Alex Lee" maxLength={80} required />
          </label>
          <label>
            Username
            <input
              name="username"
              autoComplete="username"
              placeholder="alexlee"
              pattern="[a-zA-Z0-9_\-]{3,32}"
              title="3–32 letters, numbers, hyphens or underscores"
              maxLength={32}
              required
            />
          </label>
        </div>
      )}
      <label>
        Email address
        <input
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete={register ? "email" : "username"}
          maxLength={254}
          required
        />
      </label>
      <div>
        <label htmlFor="pa-password">Password</label>
        <div className="pa-secret">
          <input
            id="pa-password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete={register ? "new-password" : "current-password"}
            minLength={register ? 8 : undefined}
            placeholder={register ? "At least 8 characters" : "Enter your password"}
            required
          />
          <button
            type="button"
            onClick={() => show(!visible)}
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </div>
      </div>
      {error && (
        <div role="alert">
          {error}{" "}
          {embed && (
            <a
              href={"/login?callbackUrl=" + encodeURIComponent(callbackUrl)}
              target="_blank"
              rel="noopener"
            >
              Open in new tab
            </a>
          )}
        </div>
      )}
      <button className="pa-primary" disabled={busy} type="submit">
        {busy ? <LoaderCircle className="animate-spin" /> : register ? "Create account" : "Sign in"}
      </button>
      {(google || github) && (
        <div className="pa-social">
          {(google ? ["Google"] : []).concat(github ? ["GitHub"] : []).map((name) => (
            <button
              type="button"
              key={name}
              disabled={busy}
              onClick={async () => {
                await requestEmbedStorageAccess()
                await signIn(name.toLowerCase(), { callbackUrl })
              }}
            >
              Continue with {name}
            </button>
          ))}
        </div>
      )}
    </form>
  )
}
