# Tenant HTTPS on Coolify

The wildcard DNS record for `*.meindesk.gr` points to the Coolify server. Explicit A or CNAME records take precedence. Keep mail, admin, games, demo, PDA and any other independent services out of the tenant list. The four original tenant hosts and the main website are configured directly on the application.

The production application has the Docker network alias `meindesk-origin`. Both it and the tenant-router service use the same runtime-only `TENANT_ROUTING_SECRET`. The router can read a filtered list of names. It has no database credentials or Docker socket.

Every 20 seconds the router polls the application and updates one Traefik file when the list changes. Traefik obtains and renews individual certificates with the existing Let's Encrypt HTTP resolver. Issuance is subject to CA rate limits. A failed poll keeps the last valid configuration. Deleted or inactive sites lose their routes after a successful poll.

The router is deployed separately from the Next.js application. Run `node ops/compose.mjs` to print the Coolify service definition. Keep the service on the shared Coolify network. Set the secret before starting. Confirm synchronization in the service logs and verify the HTTPS response for a newly created site.

## Custom domains
Set TENANT_ORIGIN_IPV4 on the application to its public IPv4 address. Run ops/domain-indexes.js with mongosh on the app database before deployment. This release uses DomainBinding. Check that the legacy SiteDomain collection is empty before switching. Existing legacy domains would require re-verification. Router compose is unchanged.

Keep a distinct TXT challenge at _meindesk.<host> and point the A record directly to the configured IP. Start in DNS only mode. Once verified, Cloudflare Full (strict) is supported. Exclude /.well-known/ from redirects, challenges and caching for ACME and routing checks. The application needs outbound HTTPS to the origin, Cloudflare edges and api.cloudflare.com/client/v4/ips.

The router polls every 20 seconds. Each poll checks up to 12 due bindings using indexed queries. Healthy domains are checked every 15 minutes. A negative DNS result drops the route, while resolver failures retain a previously valid route for up to 24 hours and flag the failed attempt. Expiry warnings appear within 14 days. The dashboard displays the earliest observed expiry. Changing primary redirects verified aliases on GET/HEAD. The platform subdomain remains independent.

## Local verification
Use a disposable local replica set only, then generate the client and apply the Prisma schema locally. Run the following in a shell with DATABASE_URL set to mongodb://127.0.0.1:PORT/domains?directConnection=true&replicaSet=rs0 (replace PORT). Use OpenSSL 3.

```sh
node --test ops/*.test.mjs
certdir=$(mktemp -d)
openssl req -x509 -newkey rsa:2048 -nodes -days 2 -subj '/CN=example.org' -addext 'subjectAltName=DNS:example.org,DNS:www.example.org' -keyout "$certdir/key" -out "$certdir/cert"
QA_KEY="$certdir/key" NODE_EXTRA_CA_CERTS="$certdir/cert" node --test ops/domains.integration.cjs
rm "$certdir/key" "$certdir/cert"
rmdir "$certdir"
```

The integration test substitutes session and DNS responses and uses a loopback HTTPS listener with the real domain handlers, proxy and MongoDB. For the dashboard browser test run a local production build on localhost with the disposable meincheck database, NEXTAUTH_URL, NEXTAUTH_SECRET, TENANT_ROUTING_SECRET and TENANT_ORIGIN_IPV4=127.0.0.1. Run node --test ops/domains.browser.cjs with the same environment.
