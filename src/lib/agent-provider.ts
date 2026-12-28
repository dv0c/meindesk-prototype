import { estimate, packPrompt, windows } from "./agent-budget"
import { z } from "zod"
const input = z.object({
  provider: z.enum(["openai", "gemini"]),
  model: z.string().regex(/^[a-zA-Z0-9._-]{1,90}$/),
  key: z.string().trim().min(8).max(512).regex(/^\S+$/).optional(),
  window: z.union([z.literal(windows[0]), z.literal(windows[1]), z.literal(windows[2])]).default(8192),
  context: z.string().max(120000),
  conversation: z
    .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(12000) }))
    .min(1)
    .max(12),
})
const fail = (error: string, status: number) => Response.json({ error }, { status })
export async function agentResponse(
  req: Request,
  instructions: string,
  userId?: string,
  dashboard = false,
) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return fail("JSON required.", 415)
  const parsed = input.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return fail("Check the API key, model name and message length.", 400)
  const { provider, model, context, conversation } = parsed.data
  let key = parsed.data.key
  if (!key && userId) {
    const { savedConnection } = await import("./agent-connection")
    const saved = await savedConnection(userId)
    if (saved?.provider === provider) key = saved.key
  }
  if (!key) return fail("Reconnect your provider in API settings.", 401)
  let prompt: string
  try {
    prompt = packPrompt(conversation, context)
  } catch {
    return fail("Invalid workspace context.", 400)
  }
  const limit = parsed.data.window
  const estimated = estimate(instructions) + estimate(prompt) + 16
  if (estimated > limit)
    return fail("Context window full. Shorten this request or choose a larger window.", 413)
  const outputLimit = dashboard
    ? limit === 16384
      ? 6000
      : 2048
    : limit === 4096
      ? 3072
      : limit === 8192
        ? 6144
        : 12000
  const gemini = provider === "gemini"
  const url = gemini
    ? "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent"
    : "https://api.openai.com/v1/chat/completions"
  const headers: Record<string, string> = { "Content-Type": "application/json" }
  if (gemini) headers["x-goog-api-key"] = key
  else headers.Authorization = "Bearer " + key
  try {
    const result = await fetch(url, {
      method: "POST",
      headers,
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.any([req.signal, AbortSignal.timeout(105000)]),
      body: JSON.stringify(
        gemini
          ? {
              systemInstruction: { parts: [{ text: instructions }] },
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: "application/json", maxOutputTokens: outputLimit },
            }
          : {
              model,
              store: false,
              response_format: { type: "json_object" },
              messages: [
                { role: "system", content: instructions },
                { role: "user", content: prompt },
              ],
              max_completion_tokens: outputLimit,
            },
      ),
    })
    if (gemini && result.status === 404)
      return fail(
        "Gemini model unavailable for this account. Choose another Gemini model from the model menu.",
        502,
      )
    if (!result.ok)
      return fail(
        result.status === 429
          ? "Provider quota or rate limit reached."
          : result.status === 401 || result.status === 403
            ? "Provider rejected your API key or model access."
            : "Provider error (" + result.status + "). Check the model, key and context size.",
        502,
      )
    const json = await result.json()
    const usage = gemini ? json.usageMetadata : json.usage
    const inputTokens = usage?.promptTokenCount ?? usage?.prompt_tokens
    const total = usage?.totalTokenCount ?? usage?.total_tokens
    const output =
      Number.isSafeInteger(total) && Number.isSafeInteger(inputTokens)
        ? total - inputTokens
        : (usage?.completion_tokens ?? usage?.candidatesTokenCount)
    const metrics: Record<string, string> = {
      "Cache-Control": "no-store",
      "X-Agent-Estimate": String(estimated),
    }
    for (const [name, n] of Object.entries({
      Input: inputTokens,
      Output: output,
      Cached: usage?.cachedContentTokenCount ?? usage?.prompt_tokens_details?.cached_tokens,
    })) {
      if (Number.isSafeInteger(n) && n >= 0) metrics["X-Agent-" + name] = String(n)
    }
    const incomplete = (error: string) => Response.json({ error }, { status: 502, headers: metrics })
    if (
      json.candidates?.[0]?.finishReason === "MAX_TOKENS" ||
      json.choices?.[0]?.finish_reason === "length"
    )
      return incomplete("Output limit reached. Split the task or increase the context setting.")
    const raw = gemini
      ? json.candidates?.[0]?.content?.parts?.map((p: { text: string }) => p.text).join("")
      : json.choices?.[0]?.message?.content
    if (typeof raw !== "string" || raw.includes(key))
      return incomplete("Empty or invalid response. Try a smaller task.")
    try {
      return Response.json(JSON.parse(raw), { headers: metrics })
    } catch {
      return incomplete("Invalid JSON response. Try a smaller task.")
    }
  } catch {
    return fail("Agent request interrupted or incomplete. Try a smaller task.", 502)
  }
}
