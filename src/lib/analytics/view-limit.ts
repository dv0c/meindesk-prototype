export const viewLimitSelect = {
  views: true,
  limitViews: true,
  features: { select: { viewslimit: true } },
} as const

export function hasReachedViewLimit(site: {
  views: number
  limitViews: number
  features: { viewslimit: number } | null
}) {
  const limit = site.features?.viewslimit ?? site.limitViews
  return limit > 0 && site.views >= limit
}
