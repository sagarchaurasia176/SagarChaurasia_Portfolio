import { useState, type RefObject } from "react"
import { ArrowUpRight, BriefcaseBusiness, FileText, FolderKanban, Github, House, Layers3, Linkedin, Mail, MessageSquare, PanelLeft, Plus, Search, SquareCode, Trash2, UserRound, X } from "lucide-react"
import { profile } from "../data/profile"
import type { Chat } from "../useChat"
import { Avatar } from "./ProfileCard"

interface Props {
  chats: Chat[]
  active?: string
  mobile: boolean
  close: () => void
  select: (id?: string) => void
  remove: (id: string) => void
  search: RefObject<HTMLInputElement | null>
  send: (question: string) => void
  resume: () => void
  busy: boolean
}

export default function Sidebar({ chats, active, mobile, close, select, remove, search, send, resume, busy }: Props) {
  const [query, setQuery] = useState("")
  const term = query.trim().toLowerCase()
  const items = [
    [House, "Home", () => select()],
    [UserRound, "About", () => send("Tell me about yourself")],
    [FolderKanban, "Projects", () => send("Show me your best projects")],
    [BriefcaseBusiness, "Experience", () => send("What’s your work experience?")],
    [Layers3, "Tech stack", () => send("What’s your tech stack?")],
    [FileText, "Resume", resume],
    [Mail, "Contact", () => send("How can I contact you?")],
  ] as const
  const visible = items.filter(([, label]) => label.toLowerCase().includes(term))
  const filtered = chats.filter(c => c.turns.some(t => (t.question + " " + t.answer).toLowerCase().includes(term)))
  function choose(action: () => void) {
    setQuery("")
    action()
  }
  return <aside className="sidebar flex flex-col">
    <div className="brand flex items-center">
      <SquareCode className="mark" aria-hidden /> FolioChat
      <button className="icon ml-auto" aria-label={mobile ? "Close menu" : "Collapse sidebar"} onClick={close}>
        {mobile ? <X /> : <PanelLeft />}
      </button>
    </div>
    <button className="new" onClick={() => choose(() => select())}><Plus /> New chat</button>
    <label className="search"><Search /><input ref={search} type="search" aria-label="Search portfolio and chats" placeholder="Search"
      value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => {
        if (e.key === "Escape" && query) { e.preventDefault(); setQuery("") }
        if (e.key === "Enter" && term) {
          if (visible.length) { if (!busy) choose(visible[0][2]) }
          else if (filtered.length) choose(() => select(filtered[0].id))
        }
      }} />
      {!mobile && !query && <kbd>{navigator.platform.includes("Mac") ? "⌘" : "Ctrl"} K</kbd>}
    </label>
    <div className="side-content min-h-0 overflow-y-auto flex-1">
      {!!visible.length && <nav aria-label="Portfolio">
        <h2>Pinned</h2>
        {visible.map(([Icon, label, action]) =>
          <button key={label} aria-current={label === "Home" && !active ? "page" : undefined}
            disabled={busy && label !== "Home" && label !== "Resume"} onClick={() => choose(action)}>
            <Icon />{label}
          </button>)}
      </nav>}
      <section aria-label="Chat history">
        <h2>Recent</h2>
        {!filtered.length && <p>{term ? "No matching conversations." : "Your conversations will appear here."}</p>}
        {filtered.map(chat => {
          const label = chat.turns[0].question
          return <div className="history flex items-center" key={chat.id} data-selected={active === chat.id}>
            <button className="flex-1 min-w-0" title={label} aria-current={active === chat.id} onClick={() => choose(() => select(chat.id))}>
              <MessageSquare /><span className="truncate">{label}</span>
            </button>
            <button className="icon" aria-label={"Delete chat " + label} onClick={() => remove(chat.id)}><Trash2 /></button>
          </div>
        })}
      </section>
    </div>
    <a className="profile flex items-center" href="/about" title="About Sagar">
      <Avatar /><span>{profile.name}<small className="block">{profile.title}</small></span>
      <ArrowUpRight size={16} className="ml-auto" />
    </a>
    <div className="social">
      <a href={profile.links.github} target="_blank" rel="noreferrer"><Github />GitHub</a>
      <a href={profile.links.linkedin} target="_blank" rel="noreferrer"><Linkedin />LinkedIn</a>
    </div>
  </aside>
}
