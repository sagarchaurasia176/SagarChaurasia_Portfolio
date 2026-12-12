import { ArrowUpRight, Download, FileText, Github, Globe, Linkedin, Mail, MessageSquare, PanelLeft, Plus, SquareTerminal, Trash2, X } from "lucide-react"
import { profile } from "../data/profile"
import type { Chat } from "../useChat"

const links = [
  { icon: FileText, text: "Resume", href: profile.links.resume },
  { icon: Github, text: "GitHub", href: profile.links.github },
  { icon: Linkedin, text: "LinkedIn", href: profile.links.linkedin },
  { icon: Mail, text: "Email", href: "mailto:" + profile.email },
  { icon: Globe, text: "Live portfolio", href: profile.links.portfolio },
]

interface Props {
  chats: Chat[]
  active?: string
  mobile: boolean
  close: () => void
  select: (id?: string) => void
  remove: (id: string) => void
}

export default function Sidebar({ chats, active, mobile, close, select, remove }: Props) {
  const first = profile.name.split(" ")[0]
  return <aside className="sidebar flex flex-col">
    <div className="brand flex items-center">
      <SquareTerminal size={28} className="accent" aria-hidden />
      <span>{first}<span className="accent">_Chaurasia</span></span>
      <button className="icon ml-auto" aria-label={mobile ? "Close menu" : "Collapse sidebar"} onClick={close}>
        {mobile ? <X /> : <PanelLeft />}
      </button>
    </div>
    <button className="new flex items-center gap-3" onClick={() => select()}>
      <Plus size={19} /> New chat
      {!mobile && <kbd className="ml-auto">Ctrl K</kbd>}
    </button>
    <div className="side-content min-h-0 overflow-y-auto flex-1">
      <nav aria-label="Quick links">
        <h2>Quick links</h2>
        {links.map(({ icon: Icon, text, href }, index) =>
          <a key={text} href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer">
            <Icon size={18} />{text}
            {index === 0 ? <Download size={15} className="ml-auto" /> : <ArrowUpRight size={15} className="ml-auto" />}
          </a>)}
      </nav>
      <section aria-label="Chat history">
        <h2>Recent chats</h2>
        {!chats.length && <p>No chats yet</p>}
        {chats.map(chat => {
          const label = chat.turns[0].question
          return <div className="history flex items-center" key={chat.id} data-selected={active === chat.id}>
            <button className="flex items-center gap-3 flex-1 min-w-0" title={label} aria-current={active === chat.id} onClick={() => select(chat.id)}>
              <MessageSquare size={16} className="shrink-0" /><span className="truncate">{label}</span>
            </button>
            <button className="icon" aria-label={"Delete chat " + label} onClick={() => remove(chat.id)}><Trash2 /></button>
          </div>
        })}
      </section>
    </div>
    <a className="profile flex items-center gap-3" href="/about" title="About Sagar">
      <span className="monogram">{profile.name.split(" ").map(n => n[0]).join("")}</span>
      <span>{profile.name}<small className="block">{profile.title}</small></span>
      <ArrowUpRight size={16} className="ml-auto" />
    </a>
  </aside>
}
