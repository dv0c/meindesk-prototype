import { PrototypeLogo } from "@/builder/PrototypeLogo"
import { redirect } from "next/navigation"
import { getAuthSession } from "@/lib/auth"
import { sanitizeLoginCallbackUrl } from "@/lib/auth/safe-callback-url"
import { LoginForm } from "@/components/login-form"
import "./access.css"

export type AccessProps = {
  searchParams: Promise<{ callbackUrl?: string; embed?: string; error?: string }>
}
export default async function AuthScreen({
  searchParams,
  register = false,
}: AccessProps & { register?: boolean }) {
  const params = await searchParams
  const callbackUrl = sanitizeLoginCallbackUrl(params.callbackUrl)
  if ((await getAuthSession())?.user?.id) redirect(callbackUrl)
  const embed = params.embed === "1"
  const query = new URLSearchParams()
  if (callbackUrl !== "/dashboard") query.set("callbackUrl", callbackUrl)
  if (embed) query.set("embed", "1")
  const alternate = (register ? "/login" : "/signup") + (query.size ? "?" + query : "")
  return (
    <main className={"pt-access" + (embed ? " is-embed" : "")}>
      <section>
        <div className="pa-wordmark">
          <PrototypeLogo />
        </div>
        <div className="pa-content">
          <h1>{register ? "Create your account" : "Welcome back"}</h1>
          <p>
            {register
              ? "Start your first website with Prototype."
              : "Sign in to your Prototype workspace."}
          </p>
          <LoginForm
            register={register}
            callbackUrl={callbackUrl}
            embed={embed}
            authError={!!params.error}
            google={!!(process.env.GOOGLE_ID && process.env.GOOGLE_SECRET)}
            github={!!(process.env.GITHUB_ID && process.env.GITHUB_SECRET)}
          />
          <p className="pa-switch">
            {register ? "Already have an account?" : "New to Prototype?"}{" "}
            <a href={alternate}>{register ? "Sign in" : "Create an account"}</a>
          </p>
        </div>
      </section>
      {!embed && (
        <aside aria-hidden="true">
          <div className="pa-poster" />
        </aside>
      )}
    </main>
  )
}
