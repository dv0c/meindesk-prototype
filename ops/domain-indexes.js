// Run with mongosh on the application database before deploying.
db.DomainBinding.createIndex({ claim: 1 }, { unique: true, name: "DomainBinding_claim_key" })
db.DomainBinding.createIndex({ nextAt: 1 }, { name: "DomainBinding_nextAt_idx" })
db.DomainBinding.createIndex({ expiresAt: 1 }, { name: "DomainBinding_expiresAt_idx" })
db.DomainBinding.createIndex({ siteId: 1, ownerId: 1 }, { name: "DomainBinding_siteId_ownerId_idx" })
db.DomainEvent.createIndex(
  { siteId: 1, ownerId: 1, at: 1 },
  { name: "DomainEvent_siteId_ownerId_at_idx" },
)
