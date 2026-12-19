import { lazy, Suspense, useLayoutEffect, useRef, useState } from "react"
import { BriefcaseBusiness, Check, Copy, FileText, FolderKanban, GraduationCap, Sparkles } from "lucide-react"
import ProfileCard from "./ProfileCard"
import { profile } from "../data/profile"
import type { Turn } from "../useChat"
import { ExperienceCard, ProjectCard, SkillCard } from "./Cards"

const Markdown = lazy(() => import("react-markdown"))
const Resume = lazy(() => import("./Resume"))
const links = new Set([
  ...Object.values(profile.links), "mailto:" + profile.email,
  ...profile.projects.flatMap(p => [p.source, p.url]),
])

function MessageBubble({ turn, loading, resume }: { turn: Turn; loading: boolean; resume: () => void }) {
  const [copy, setCopy] = useState("")
  const jobs = profile.experience.filter(job => turn.cards?.experience?.includes(job.company)
    || (job.project && turn.cards?.projects?.includes(job.project.name)))
  const projects = profile.projects.filter(p => turn.cards?.projects?.includes(p.name) && !jobs.some(job => job.project === p))
  const groups = [
    { title: "Personal projects", Icon: FolderKanban, items: projects },
    { title: "Freelance work", Icon: BriefcaseBusiness, items: jobs.filter(job => job.category === "Freelance work") },
    { title: "Internships", Icon: GraduationCap, items: jobs.filter(job => job.category === "Internships") },
  ].filter(group => group.items.length)
  const skills = turn.cards?.skills ? Object.entries(profile.skills) : []

  async function copyAnswer() {
    try {
      await navigator.clipboard.writeText([
        turn.answer,
        ...skills.map(([group, list]) => group + " — " + list.join(", ")),
        ...(turn.cards?.contact ? [profile.email, profile.phone, profile.links.linkedin, profile.links.github] : []),
        ...(turn.cards?.resume ? [profile.links.resume] : []),
        ...groups.flatMap(({ title, items }) => [title, ...items.map(item => ("company" in item
          ? [item.company, item.role, item.dates, item.location, ...item.highlights, item.stack.join(", "), item.project?.url]
          : [item.name, item.summary, ...item.highlights ?? [], item.stack.join(", "), item.url, item.source]
        ).filter(Boolean).join("\n"))]),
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
      <span className="assistant"><Sparkles size={19} /></span>
      <div className="min-w-0 flex-1">
        <div className="byline">Sagar’s assistant <small>{turn.source === "local" ? "Local profile" : turn.source === "gemini" ? "Gemini" : ""}</small></div>
        <div aria-live="polite" aria-busy={loading}>
          {turn.error && <p role="alert">{turn.error}</p>}
          {loading && !turn.answer && <span role="status" className="typing" aria-label="Generating answer"><i /><i /><i /></span>}
          <div className="md">
            <Suspense fallback={turn.answer}>
              <Markdown skipHtml disallowedElements={["img"]} urlTransform={url => links.has(url) ? url : undefined}
                components={{ a: ({ href, children }) => href === profile.links.resume
                  ? <button onClick={resume}>View resume</button>
                  : href ? <a href={href} target="_blank" rel="noreferrer">{children}</a> : <>{children}</> }}>{turn.answer}</Markdown>
            </Suspense>
          </div>
          {turn.stopped && <small>Generation stopped</small>}
          {groups.map(({ title, Icon, items }) => <section key={title} className="work-group" aria-label={title}>
            <h2><Icon size={19} aria-hidden />{title}</h2>
            {items.map(item => "company" in item
              ? <ExperienceCard job={item} key={item.company} />
              : <ProjectCard item={item} key={item.name} />)}
          </section>)}
          {skills.map(([group, list]) => <SkillCard key={group} group={group} items={list} />)}
          {turn.cards?.contact && <ProfileCard resume={resume} />}
          {turn.cards?.resume && <section className="preview">
            <Suspense fallback={<p role="status">Opening résumé…</p>}><Resume expand={resume} /></Suspense>
          </section>}
        </div>
        {!loading && turn.answer && <div className="reply-actions">
          <button className="copy" aria-label="Copy reply" onClick={copyAnswer}>
            {copy === "Copied" ? <Check size={16} /> : <Copy size={16} />}<span role="status">{copy || "Copy"}</span>
          </button>
          {!!jobs.length && !turn.cards?.resume && <button onClick={resume}><FileText size={16} />View resume</button>}
        </div>}
      </div>
    </div>
  </section>
}

export default function MessageList({ turns, busy, resume }: { turns: Turn[]; busy: boolean; resume: () => void }) {
  const list = useRef<HTMLDivElement>(null)
  // Follow new text only until the beginning of the reply reaches the top.
  // A long pasted question should never push the answer out of view.
  useLayoutEffect(() => {
    const el = list.current
    const last = el?.lastElementChild
    const reply = last?.querySelector<HTMLElement>(".reply")
    if (!el || !(last instanceof HTMLElement) || !reply) return
    let position = el.scrollTop
    const align = () => {
      if (Math.abs(position - el.scrollTop) > 1) return
      const longQuestion = reply.offsetTop - last.offsetTop > el.clientHeight / 3
      el.scrollTop = longQuestion ? reply.offsetTop - 12 : last.offsetTop
      position = el.scrollTop
    }
    align()
    const observer = new ResizeObserver(align)
    observer.observe(last)
    return () => observer.disconnect()
  }, [turns.length])
  return <div className="messages" ref={list} aria-label="Conversation" role="log" aria-live="off" tabIndex={0}>
    {turns.map((turn, index) => <MessageBubble key={index} turn={turn} resume={resume} loading={busy && index === turns.length - 1} />)}
  </div>
}
