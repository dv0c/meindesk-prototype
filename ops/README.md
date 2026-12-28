# Tenant HTTPS on Coolify

The wildcard DNS record for `*.meindesk.gr` points to the Coolify server. Explicit A or CNAME records take precedence. Keep mail, admin, games, demo, PDA and any other independent services out of the tenant list. The four original tenant hosts and the main website are configured directly on the application.

The production application has the Docker network alias `meindesk-origin`. Both it and the tenant-router service use the same runtime-only `TENANT_ROUTING_SECRET`. The router can read a filtered list of names. It has no database credentials or Docker socket.

Every 20 seconds the router polls the application and updates one Traefik file when the list changes. Traefik obtains and renews individual certificates with the existing Let's Encrypt HTTP resolver. Issuance is subject to CA rate limits. A failed poll keeps the last valid configuration. Deleted or inactive sites lose their routes after a successful poll.

The router is deployed separately from the Next.js application. Run `node ops/compose.mjs` to print the Coolify service definition. Keep the service on the shared Coolify network. Set the secret before starting. Confirm synchronization in the service logs and verify the HTTPS response for a newly created site.
