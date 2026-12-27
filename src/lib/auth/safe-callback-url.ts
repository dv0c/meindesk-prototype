const fallback = "/dashboard"

export function sanitizeLoginCallbackUrl(raw: string | null | undefined): string {
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\"))
    return fallback
  try {
    const url = new URL(raw, "https://prototype.invalid")
    if (url.origin !== "https://prototype.invalid") return fallback
    if (
      !/^\/dashboard(?:\/|$)/.test(url.pathname) &&
      !/^\/prototype\/[a-f0-9]{24}\/[a-z]+(?:\/|$)/i.test(url.pathname)
    )
      return fallback
    return url.pathname + url.search + url.hash
  } catch {
    return fallback
  }
}
