export const windows = [4096, 8192, 16384] as const
export type WindowSize = (typeof windows)[number]
export type Turn = { role: "user" | "assistant"; text: string }
const encoder = new TextEncoder()
// Local, conservative heuristic for JSON and multilingual prompts. Provider counts take precedence.
export function estimate(text: string) {
  return Math.ceil(encoder.encode(text).length / 3)
}
export function packPrompt(conversation: Turn[], context: string) {
  return JSON.stringify({ conversation, workspace: JSON.parse(context) })
}
export function recent(history: Turn[], latest: Turn, limit: number) {
  const result = [latest]
  let left = Math.min(limit / 4, 2400)
  for (let i = history.length - 1; i >= 0 && result.length < 9; i--) {
    const turn = history[i]
    const cost = estimate(JSON.stringify(turn)) + 1
    if (cost > left) break
    result.unshift(turn)
    left -= cost
  }
  return result
}
export function allowance(limit: number, conversation: Turn[], dashboard = false) {
  const overhead = dashboard ? 850 : 2150
  const cost = () => estimate(JSON.stringify(conversation))
  while (conversation.length > 1 && cost() + overhead + 900 > limit) conversation.shift()
  return Math.max(0, limit - overhead - cost())
}
