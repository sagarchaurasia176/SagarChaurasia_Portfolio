import { useEffect, useRef, useState } from "react"
import { dataLines, lookup, maxQuestion, type Cards, type ChatEvent, type Message } from "./chat"

export type Turn = { question: string; answer: string; cards?: Cards; source?: "gemini" | "local"; stopped?: boolean; error?: string }
export type Chat = { id: string; turns: Turn[] }

const key = "portfolio-chats-v1"
function savedChats(): Chat[] {
  try {
    const chats: Chat[] = JSON.parse(localStorage.getItem(key) || "[]")
    return chats.filter(chat => typeof chat.id === "string" && chat.turns.length &&
      chat.turns.every(turn => typeof turn.question === "string" && typeof turn.answer === "string" &&
        (!turn.cards?.projects || Array.isArray(turn.cards.projects)) &&
        (!turn.cards?.experience || Array.isArray(turn.cards.experience)) && !turn.error)).slice(0, 25)
  } catch {
    return []
  }
}

function history(turns: Turn[], question: string): Message[] {
  const messages: Message[] = []
  for (const turn of turns.filter(t => t.answer && !t.stopped && !t.error).slice(-4)) {
    messages.push({ role: "user", content: turn.question }, { role: "assistant", content: turn.answer.slice(0, 6000) })
  }
  return [...messages, { role: "user", content: question }]
}

export function useChat() {
  const [chats, setChats] = useState(savedChats)
  const [active, setActive] = useState<string>()
  const [busy, setBusy] = useState(false)
  const controller = useRef<AbortController | null>(null)
  const turns = chats.find(chat => chat.id === active)?.turns ?? []

  useEffect(() => {
    if (busy) return
    try {
      localStorage.setItem(key, JSON.stringify(chats.map(c => ({ ...c, turns: c.turns.filter(t => !t.error).slice(-50) }))))
    } catch { /* Storage can be disabled in private browsers. */ }
  }, [chats, busy])

  useEffect(() => () => controller.current?.abort(), [])

  function stop() {
    controller.current?.abort()
    controller.current = null
    setBusy(false)
    setChats(list => list.map(chat => chat.id === active ? {
      ...chat, turns: chat.turns.map((turn, i) => i === chat.turns.length - 1 ? { ...turn, stopped: true } : turn),
    } : chat))
  }

  function select(id?: string) {
    if (controller.current) stop()
    setActive(id)
  }

  function remove(id: string) {
    if (active === id) select()
    setChats(list => list.filter(c => c.id !== id))
  }

  async function send(raw: string) {
    const question = raw.trim()
    if (!question || question.length > maxQuestion || controller.current) return
    const id = active ?? crypto.randomUUID?.() ?? Date.now().toString()
    const abort = new AbortController()
    controller.current = abort
    setActive(id)
    setBusy(true)
    const messages = history(turns, question)
    // Profile cards are deterministic. Readers can browse them while Gemini streams.
    const local = lookup(question, messages.at(-3)?.content)
    let turn: Turn = { question, answer: "", cards: local.cards }
    function update(changes: Partial<Turn>) {
      if (abort.signal.aborted) return
      turn = { ...turn, ...changes }
      const current = { id, turns: [...turns, turn] }
      setChats(list => [current, ...list.filter(c => c.id !== id)].slice(0, 25))
    }
    update({})
    try {
      if (local.localOnly) {
        update({ answer: local.text, source: "local" })
        return
      }
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.any([abort.signal, AbortSignal.timeout(20000)]),
        body: JSON.stringify({ messages }),
      })
      if (!response.ok || !response.body || !response.headers.get("content-type")?.includes("text/event-stream")) throw new Error()
      for await (const line of dataLines(response.body)) {
        const event: ChatEvent = JSON.parse(line)
        if ("reset" in event) update({ answer: "" })
        if ("delta" in event) update({ answer: turn.answer + event.delta })
        if ("done" in event) {
          if (!turn.answer.trim()) throw new Error("Empty answer")
          update({ cards: event.cards, source: event.source })
          return
        }
      }
      throw new Error("Incomplete stream")
    } catch {
      if (abort.signal.aborted) return
      update({ answer: local.text, cards: local.cards, source: "local" })
    } finally {
      if (controller.current === abort) {
        controller.current = null
        setBusy(false)
      }
    }
  }

  return { chats, active, busy, turns, select, remove, send, stop }
}
