type Peer = {
  id: string
  site: string
  user: string
  name: string
  image: string | null
  send: (packet: unknown) => void
  sequence: number
}
const globalRooms = globalThis as typeof globalThis & { prototypeCanvas?: Map<string, Peer> }
export const peers = (globalRooms.prototypeCanvas ??= new Map<string, Peer>())
export function broadcast(site: string, event: unknown, except?: string) {
  for (const [key, p] of peers) if (key !== except && p.site === site) p.send(event)
}
