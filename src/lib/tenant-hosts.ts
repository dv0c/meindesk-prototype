/** Test tenants removed 2026-12-24 — answer 404, never rewrite to a tenant. */
export const REMOVED_TEST_SUBDOMAINS = new Set([
  "mokiklil",
  "prototype",
  "tofagitoy",
  "greece-athens-travel",
  "awdawd",
  "tests",
  "efindly-ab8qw",
  "sophia-platanisioti-0oodu",
]);

const reserved = new Set([
  ...REMOVED_TEST_SUBDOMAINS,
  "www", "mail", "games", "studio-pda", "management-pda", "demo",
  "api", "admin", "auth", "smtp", "imap", "pop", "webmail", "ns1", "ns2",
])

export function availableTenantName(name: string) {
  return /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(name) && !reserved.has(name)
}
