import { readFileSync } from "node:fs"
const code = readFileSync(new URL("./tenant-router.mjs", import.meta.url)).toString("base64")
console.log(`services:
  tenant-router:
    image: node:22-alpine
    restart: unless-stopped
    cap_drop: [ALL]
    security_opt:
      - no-new-privileges:true
    environment:
      TENANT_ROUTING_SECRET: \${TENANT_ROUTING_SECRET}
    volumes:
      - type: bind
        source: /data/coolify/proxy/dynamic/meindesk-tenants.yaml
        target: /routes/meindesk.yaml
        isDirectory: false
        content: "http: {}"
    entrypoint:
      - node
      - --input-type=module
      - --eval
      - "await import('data:text/javascript;base64,${code}')"`)
