"use server"

import { inviteMember, removeMember } from "./team-actions"

export async function inviteUserToSite(siteId: string, email: string) {
  return inviteMember(siteId, email)
}
export async function removeUserFromSite(siteId: string, userId: string) {
  return removeMember(siteId, userId)
}
