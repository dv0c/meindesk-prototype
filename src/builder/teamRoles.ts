export const teamRoles = ["Editor", "Writer", "Reviewer"] as const
export type TeamRole = typeof teamRoles[number]

export const roleSummary: Record<TeamRole, string> = {
  Editor: "Edit website drafts and manage shared media.",
  Writer: "Create and edit article drafts only. No deletion or uploads.",
  Reviewer: "View website drafts and previews without editing.",
}

export function validRole(value: unknown): value is TeamRole {
  return teamRoles.some(role => role === value)
}

export function invitationRole(value: unknown): TeamRole {
  return value === "MEMBER" ? "Editor" : validRole(value) ? value : "Reviewer"
}

export function rolesOf(value: unknown): Record<string, TeamRole> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {}
  return Object.fromEntries(Object.entries(value).map(([id, role]) => [id, invitationRole(role)]))
}

// Members added before roles existed retain their previous edit access.
export function memberRole(value: unknown, id: string): TeamRole {
  return rolesOf(value)[id] ?? "Editor"
}

export function canSaveDraft(role: TeamRole, previous: Record<string, {kind: string}>, changes: {id:string; kind:string}[], deleted: string[]) {
  if (role === "Editor") return true
  return role === "Writer" && !deleted.length && changes.every(doc =>
    doc.kind === "article" && (!previous[doc.id] || previous[doc.id].kind === "article"))
}
