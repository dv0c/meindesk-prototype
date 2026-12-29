import {appearance} from "./siteSeo"
import { db } from "@/lib/db"

export async function workspaceAccount(user: {
  id: string
  name?: string | null
  email?: string | null
}) {
  const sites = await db.site.findMany({
    where: { OR: [{ userId: user.id }, { members: { some: { id: user.id } } }] },
    select: { id: true, title: true, userId: true, settings:true },
    orderBy: { createdAt: "desc" },
  })
  return {
    email: user.email,
    name: user.name || user.email || "Account",
    sites: sites.map(({ id, title, userId,settings }) => ({ id, title, favicon:appearance(settings).favicon, owner: userId === user.id })),
  }
}

// A pending DNS connection must not hide the published site on the default host.
export function publishedSiteUrl({ url, subdomain }: { url: string; subdomain: string }) {
  if (/^https?:\/\//i.test(url)) return url.replace(/\/$/, "")
  return /^[a-z0-9-]+$/i.test(subdomain) ? "https://" + subdomain + ".meindesk.gr" : null
}
