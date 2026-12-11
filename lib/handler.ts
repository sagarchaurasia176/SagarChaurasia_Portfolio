import type { IncomingMessage, ServerResponse } from "node:http"
import { setTimeout as delay } from "node:timers/promises"
import { z } from "zod"
import { lookup, maxQuestion, type ChatEvent } from "../src/chat.ts"
import { providers } from "./llm.ts"
import type { Config } from "./config.ts"

const message = z.discriminatedUnion("role", [
  z.strictObject({ role: z.literal("user"), content: z.string().trim().min(1).max(maxQuestion) }),
  z.strictObject({ role: z.literal("assistant"), content: z.string().trim().min(1).max(6000) }),
])
const request = z.strictObject({
  messages: z.array(message).min(1).max(10).refine(list =>
    list.every((item, i) => item.role === ((list.length - i) % 2 ? "user" : "assistant"))),
})

async function readBody(req: IncomingMessage) {
  const chunks: Buffer[] = []
  let length = 0
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    length += chunk.length
    if (length > 128 * 1024) {
      req.resume()
      throw new Error("Request too large")
    }
    chunks.push(chunk)
  }
  return request.parse(JSON.parse(Buffer.concat(chunks).toString("utf8")))
}

export function createChat(config: Config) {
  const visitors = new Map<string, { count: number; expires: number }>()
  const windowMs = 600_000
  let sweep = 0
  return async (req: IncomingMessage, res: ServerResponse) => {
    const fail = (status: number, error: string) => {
      res.writeHead(status, { "Content-Type": "application/json" })
      res.end(JSON.stringify({ error }))
    }
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST")
      return fail(405, "Send your question using POST.")
    }
    if (req.headers["content-type"]?.split(";")[0] !== "application/json") return fail(415, "Please send JSON.")
    const ip = req.socket.remoteAddress ?? "unknown"
    const now = Date.now()
    if (now >= sweep) {
      for (const [key, value] of visitors) if (now >= value.expires) visitors.delete(key)
      sweep = now + 60_000
    }
    let visitor = visitors.get(ip)
    if (!visitor || now >= visitor.expires) {
      visitor = { count: 0, expires: now + windowMs }
      visitors.set(ip, visitor)
    }
    if (++visitor.count > config.RATE_LIMIT_MAX) {
      res.setHeader("Retry-After", Math.ceil((visitor.expires - now) / 1000))
      return fail(429, "Too many messages. Please try again in a few minutes.")
    }
    const body = await readBody(req).catch(() => null)
    if (!body) return fail(400, "Send a question between 1 and 500 characters with valid chat history.")
    const { messages } = body
    const reply = lookup(messages.at(-1)!.content, messages.at(-3)?.content)
    const client = new AbortController()
    res.on("close", () => client.abort())
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    })
    res.flushHeaders()
    const send = (event: ChatEvent) => res.write("data: " + JSON.stringify(event) + "\n\n")
    let answered = false
    if (config.GEMINI_API_KEY && !reply.localOnly) {
      try {
        const signal = AbortSignal.any([client.signal, AbortSignal.timeout(20000)])
        for await (const delta of providers[config.LLM_PROVIDER](messages, config, signal, !!reply.cards)) {
          if (client.signal.aborted) return
          send({ delta })
          answered = true
        }
      } catch {
        if (client.signal.aborted) return
        if (answered) send({ reset: true })
        answered = false
      }
    }
    if (!answered) {
      for (const delta of reply.text.match(/\S+\s*/g) ?? []) {
        if (client.signal.aborted) return
        send({ delta })
        await delay(28)
      }
    }
    send({ done: true, cards: reply.cards })
    res.end()
  }
}
