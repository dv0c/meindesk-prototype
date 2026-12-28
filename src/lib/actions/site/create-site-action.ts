"use server"
import { revalidateTag } from "next/cache"
import { provisionProject } from "@/builder/createProject"
import { db } from "@/lib/db"
import { getAuthSession } from "@/lib/auth"
import { triggerNotification } from "@/lib/actions/notification-actions"
export async function createSite(formData: FormData) {
  // Get current logged-in user
  const session = await getAuthSession()
  if (!session?.user?.id) {
    throw new Error("You must be logged in to create a site")
  }

  const userId = session.user.id
  try {
    const site = await db.$transaction((tx) => provisionProject(tx, userId, formData), {
      timeout: 30000,
    })
    revalidateTag("site-subdomain-resolution", { expire: 0 })
    // Trigger Notification
    await triggerNotification({
      userId: session.user.id,
      title: "Site Created Successfully",
      message: `Your new site "${site.title}" is ready to edit.`,
      type: "SUCCESS",
      siteId: site.id,
      link: `/dashboard/${site.id}`,
    }).catch(() => {})

    return site
  } catch (err: any) {
    console.error("Failed to create site:", err)
    throw new Error("Could not create site. Please try again.")
  }
}
