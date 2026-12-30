"use server"

import { invitationRole, rolesOf, validRole, type TeamRole } from "@/builder/teamRoles"
import { db } from "@/lib/db"
import { getAuthSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { randomBytes } from "crypto"
import { z } from "zod"

const person = { id: true, name: true, email: true, image: true } as const

export async function getTeamMembers(siteId: string) {
  const actor = (await getAuthSession())?.user
  if (!actor?.id) return { error: "Please sign in again." }
  const site = await db.site.findUnique({
    where: { id: siteId },
    select: { userId: true, memberRoles: true, user: { select: person }, members: { select: person } },
  })
  const owner = site?.userId === actor.id
  if (!site || (!owner && !site.members.some((m) => m.id === actor.id)))
    return { error: "You no longer have access to this website." }
  const invitations = owner
    ? await db.invitation.findMany({
        where: { siteId },
        orderBy: { createdAt: "desc" },
        select: { id: true, email: true, expires: true, role: true },
      })
    : []
  return {
    owner: site.user,
    viewer: actor.id,
    roles: rolesOf(site.memberRoles),
    members: site.members.filter((m) => m.id !== site.userId),
    invitations,
  }
}

export async function inviteMember(siteId: string, input: string, role: TeamRole = "Editor") {
  if (!validRole(role)) return { error: "Invalid role." }
  const actor = (await getAuthSession())?.user
  if (!actor?.id) return { error: "Please sign in again." }
  const parsed = z.string().trim().email().max(254).safeParse(input)
  if (!parsed.success) return { error: "Enter a valid email address." }
  const email = parsed.data.toLowerCase()
  try {
    const site = await db.site.findUnique({
      where: { id: siteId },
      select: { title: true, userId: true, members: { select: { email: true } } },
    })
    if (!site || site.userId !== actor.id)
      return { error: "Only the website owner can invite people." }
    if (
      actor.email?.toLowerCase() === email ||
      site.members.some((m) => m.email?.toLowerCase() === email)
    )
      return { error: "This person already has access." }
    const recipient = await db.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
      select: { id: true },
    })
    if (!recipient)
      return { error: "No account found. Ask them to register with this address first." }
    const existing = await db.invitation.findFirst({
      where: { siteId, email: { equals: email, mode: "insensitive" } },
    })
    if (existing && existing.expires > new Date())
      return { error: "An invitation is already pending for this address." }
    await db.$transaction(async (tx) => {
      if (existing) await tx.invitation.delete({ where: { id: existing.id } })
      const invite = await tx.invitation.create({
        data: {
          email,
          siteId,
          inviterId: actor.id,
          role,
          expires: new Date(Date.now() + 604800000),
          token: randomBytes(32).toString("hex"),
        },
      })
      await tx.notification.create({
        data: {
          userId: recipient.id,
          title: "Invitation to " + site.title,
          message: (actor.name || "The owner") + " invited you as " + role + " to " + site.title + ".",
          type: "INVITATION",
          metadata: { invitationId: invite.id, siteId },
          senderId: actor.id,
        },
      })
    })
    revalidatePath("/dashboard/" + siteId + "/projects/settings/team")
    return { success: true }
  } catch {
    return { error: "Could not create the invitation. Refresh the list and try again." }
  }
}

export async function receivedInvitations() {
  const actor = (await getAuthSession())?.user
  if (!actor?.email || !actor.id) return []
  return db.invitation.findMany({
    where: { email: { equals: actor.email, mode: "insensitive" }, expires: { gt: new Date() } },
    select: {
      id: true,
      expires: true,
      role: true,
      site: { select: { title: true } },
      inviter: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  })
}

export async function acceptInvitation(invitationId: string) {
  const actor = (await getAuthSession())?.user
  if (!actor?.id || !actor.email) return { error: "Please sign in again." }
  try {
    const invitation = await db.invitation.findUnique({ where: { id: invitationId } })
    if (
      !invitation ||
      actor.email.toLowerCase() !== invitation.email.toLowerCase() ||
      invitation.expires <= new Date()
    )
      return { error: "This invitation is unavailable or expired." }
    const userId = actor.id
    await db.$transaction(async tx => {
      const site = await tx.site.findUniqueOrThrow({
        where: { id: invitation.siteId },
        select: { memberRoles: true, userId: true, memberIds: true },
      })
      if (!site.userId || site.userId !== invitation.inviterId || site.userId === userId || site.memberIds.includes(userId))
        throw Error("Invalid invitation")
      await tx.invitation.delete({ where: { id: invitationId, expires: { gt: new Date() } } })
      const role = invitationRole(invitation.role)
      await tx.site.update({
        where: { id: invitation.siteId, userId: site.userId },
        data: {
          memberRoles: { ...rolesOf(site.memberRoles), [userId]: role },
          members: { connect: { id: userId } },
        },
      })
      await tx.notification.create({ data: {
        userId: site.userId, siteId: invitation.siteId, type: "SUCCESS", title: "Invitation accepted",
        message: (actor.name || actor.email) + " joined as " + role + ".",
        link: "/dashboard/" + invitation.siteId + "/projects/settings/team",
      } })
    })
    revalidatePath("/dashboard")
    return { success: true, siteId: invitation.siteId }
  } catch {
    return { error: "Could not accept this invitation." }
  }
}
export async function declineInvitation(invitationId: string) {
  const session = await getAuthSession()
  if (!session?.user?.id) return { error: "Unauthorized" }

  try {
    const invitation = await db.invitation.findUnique({
      where: { id: invitationId },
    })

    if (!invitation) return { error: "Invitation not found" }

    if (session.user.email?.toLowerCase() !== invitation.email.toLowerCase()) {
      return { error: "Not authorized" }
    }

    await db.invitation.delete({ where: { id: invitationId } })

    revalidatePath("/")
    return { success: true }
  } catch (error) {
    return { error: "Failed to decline invitation" }
  }
}

async function updateMembership(siteId: string, userId: string, role?: TeamRole, leaving = false) {
  const actor = (await getAuthSession())?.user.id
  if (!actor) return { error: "Unauthorized" }
  try {
    await db.$transaction(async tx => {
      const site = await tx.site.findUniqueOrThrow({
        where: { id: siteId },
        select: { userId: true, memberRoles: true, memberIds: true },
      })
      if ((leaving ? actor !== userId : actor !== site.userId) ||
          site.userId === userId || !site.memberIds.includes(userId)) throw Error("Forbidden")
      const roles = rolesOf(site.memberRoles)
      if (role) roles[userId] = role
      else delete roles[userId]
      await tx.site.update({
        where: { id: siteId, userId: site.userId },
        data: { memberRoles: roles, ...(!role && { members: { disconnect: { id: userId } } }) },
      })
      if (role) await tx.notification.create({data: {
        userId, siteId, type: "INFO", title: "Website permissions updated",
        message: "Your role is now " + role + ".", link: "/dashboard/" + siteId,
      }})
    })
    revalidatePath("/dashboard", "layout")
    return { success: true }
  } catch {
    return { error: "Cannot change this membership. Check your access and try again." }
  }
}

export async function setMemberRole(siteId: string, userId: string, role: TeamRole) {
  if (!validRole(role)) return { error: "Invalid role." }
  return updateMembership(siteId, userId, role)
}
export async function removeMember(siteId: string, userId: string) {
  return updateMembership(siteId, userId)
}
export async function leaveTeam(siteId: string) {
  const actor = (await getAuthSession())?.user.id
  if (!actor) return { error: "Unauthorized" }
  return updateMembership(siteId, actor, undefined, true)
}

export async function revokeInvitation(invitationId: string) {
  const session = await getAuthSession()
  if (!session?.user?.id) return { error: "Unauthorized" }

  try {
    const invitation = await db.invitation.findUnique({
      where: { id: invitationId },
      include: { site: true },
    })

    if (!invitation) return { error: "Invitation not found" }

    // Check ownership
    if (invitation.site.userId !== session.user.id) {
      return { error: "Only the team owner can revoke invitations" }
    }

    await db.invitation.delete({ where: { id: invitationId } })

    revalidatePath(`/dashboard/${invitation.siteId}/projects/settings/team`)
    return { success: true }
  } catch (error) {
    return { error: "Failed to revoke invitation" }
  }
}
