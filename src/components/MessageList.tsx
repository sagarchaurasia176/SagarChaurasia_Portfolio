import { lazy, Suspense, useLayoutEffect, useRef, useState } from "react"
import { Check, Copy } from "lucide-react"
import { profile } from "../data/profile"
import type { Turn } from "../useChat"
import { ExperienceCard, ProjectCard } from "./Cards"

const Markdown = lazy(() => import("react-markdown"))
const links = new Set([
  ...Object.values(profile.links), "mailto:" + profile.email,
  ...profile.projects.flatMap(p => [p.source, p.url]),
])

function MessageBubble({ turn, loading }: { turn: Turn; loading: boolean }) {
  const [copy, setCopy] = useState("")
  const projects = profile.projects.filter(p => turn.cards?.projects?.includes(p.name))
  const jobs = profile.experience.filter(job => turn.cards?.experience?.includes(job.company))

  async function copyAnswer() {
    try {
      await navigator.clipboard.writeText([
        turn.answer,
        ...projects.map(p => [p.name, p.summary, p.stack.join(", "), p.url, p.source].filter(Boolean).join("\n")),
        ...jobs.map(j => [j.company, j.role, j.dates, j.location, ...j.highlights, j.stack.join(", "), j.project?.url].filter(Boolean).join("\n")),
      ].join("\n\n"))
      setCopy("Copied")
    } catch {
      setCopy("Select the reply to copy it manually.")
    }
    setTimeout(() => setCopy(""), 2300)
  }

  return <section className="turn">
    <p className="question">{turn.question}</p>
    <div className="reply">
      <img src="/bot.svg" width="38" height="38" alt="Sagar’s assistant" />
      <div className="min-w-0 flex-1">
        <div aria-live="polite" aria-busy={loading}>
          {turn.error && <p role="alert">{turn.error}</p>}
          {loading && !turn.answer && <span role="status" className="typing" aria-label="Generating answer"><i /><i /><i /></span>}
          <div className="md">
            <Suspense fallback={turn.answer}>
              <Markdown skipHtml disallowedElements={["img"]} urlTransform={url => links.has(url) ? url : undefined}>{turn.answer}</Markdown>
            </Suspense>
          </div>
          {turn.stopped && <small>Generation stopped</small>}
          {projects.map(item => <ProjectCard item={item} key={item.name} />)}
          {jobs.map(job => <ExperienceCard job={job} key={job.company} />)}
        </div>
        {!loading && turn.answer && <button className="copy" aria-label="Copy reply" onClick={copyAnswer}>
          {copy === "Copied" ? <Check size={16} /> : <Copy size={16} />}<span role="status">{copy}</span>
        </button>}
      </div>
    </div>
  </section>
}

export default function MessageList({ turns, busy }: { turns: Turn[]; busy: boolean }) {
  const list = useRef<HTMLDivElement>(null)
  const pinned = useRef(true)
  const count = useRef(0)
  useLayoutEffect(() => {
    const el = list.current
    if (!el) return
    if (count.current !== turns.length) pinned.current = true
    count.current = turns.length
    if (pinned.current) {
      const last = el.lastElementChild
      const start = last instanceof HTMLElement ? last.offsetTop : el.scrollHeight
      el.scrollTop = turns.at(-1)?.cards ? Math.min(el.scrollHeight, start) : el.scrollHeight
    }
  }, [turns])
  return <div className="messages" ref={list} aria-label="Conversation" role="log" aria-live="off" tabIndex={0}
    onScroll={e => {
      const el = e.currentTarget
      pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 70
    }}>
    {turns.map((turn, index) => <MessageBubble key={index} turn={turn} loading={busy && index === turns.length - 1} />)}
  </div>
}
