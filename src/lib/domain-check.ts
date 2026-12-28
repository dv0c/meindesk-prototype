import { Resolver } from "node:dns/promises"
import { connect } from "node:tls"

export const target = "135.125.106.47"

export function validHost(host: string) {
  return (
    host.length <= 253 &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host) &&
    !/(^|\.)(meindesk\.gr|localhost|internal|local|invalid|test|example|onion)$/.test(host)
  )
}

export async function inspectDNS(
  host: string,
  token: string,
  resolver = new Resolver({ timeout: 1500, tries: 2 }),
) {
  function absent(e: NodeJS.ErrnoException): never[] {
    if (e.code === "ENODATA" || e.code === "ENOTFOUND") return []
    throw e
  }
  const [txt, v4, v6] = await Promise.all([
    resolver.resolveTxt("_meindesk." + host).catch(absent),
    resolver.resolve4(host).catch(absent),
    resolver.resolve6(host).catch(absent),
  ])
  return {
    txt: txt.some((parts) => parts.join("") === token),
    address: v4.length > 0 && v4.every((ip) => ip === target) && !v6.length,
  }
}

// Never follow a user-controlled DNS answer for outbound connections.
export function certificateReady(host: string) {
  return new Promise<boolean>((resolve) => {
    const socket = connect({ host: target, port: 443, servername: host, rejectUnauthorized: true })
    const timer = setTimeout(() => socket.destroy(), 2200)
    socket.once("secureConnect", () => {
      resolve(socket.authorized)
      socket.destroy()
    })
    socket.once("error", () => socket.destroy())
    socket.once("close", () => {
      clearTimeout(timer)
      resolve(false)
    })
  })
}
