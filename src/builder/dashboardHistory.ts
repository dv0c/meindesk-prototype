import { z } from "zod"

const entry = z.object({
  siteId: z.string().optional(),
  kind: z.enum(["user", "assistant", "step", "failed", "manual"]),
  text: z.string(),
})
const conversation = z.object({
  id: z.string(),
  title: z.string(),
  entries: z.array(entry),
})
export type Entry = z.infer<typeof entry>
export type Conversation = z.infer<typeof conversation>

export function readChats(key?: string): Conversation[] {
  try {
    return key ? z.array(conversation).parse(JSON.parse(localStorage.getItem(key) || "[]")) : []
  } catch {
    return []
  }
}

export function saveChat(chats: Conversation[], id: string, entries: Entry[]) {
  // Save conversation text only. Never persist form values, approvals or agent snapshots.
  const messages = entries.filter(e => e.kind === "user" || e.kind === "assistant" || e.kind === "step")
    .slice(-80).map(({kind, siteId, text}) => ({
      kind, siteId,
      text: text.replace(/(?:password|secret|api[ _-]?key|token|κωδικός)\s*[:=]\s*\S+|sk-[\w-]{12,}/gi, "[private]"),
    }))
  const title = chats.find(c => c.id === id)?.title ||
    messages.find(e => e.kind === "user")?.text.trim().replace(/\s+/g, " ").slice(0, 90)
  if (!title) return chats
  const list = [{id, title, entries: messages}, ...chats.filter(c => c.id !== id)].slice(0, 30)
  let length = 0
  return list.filter(chat => {
    length += JSON.stringify(chat).length
    return length < 1_500_000
  })
}
