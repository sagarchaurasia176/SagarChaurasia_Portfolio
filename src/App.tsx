import { Menu, Moon, PanelLeftOpen, SquarePen, Sun } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { profile } from "./data/profile"
import { useChat } from "./useChat"
import Sidebar from "./components/Sidebar"
import ChatInput from "./components/ChatInput"
import MessageList from "./components/MessageList"
import SuggestionChips from "./components/SuggestionChips"
import Landscape from "./components/Landscape"

const narrow = matchMedia("(max-width: 800px)")

export default function ChatLayout() {
  const chat = useChat()
  const [light, setLight] = useState(() => {
    try { return localStorage.getItem("theme") === "light" } catch { return false }
  })
  const [mobile, setMobile] = useState(narrow.matches)
  const [collapsed, setCollapsed] = useState(false)
  const [draftId, setDraftId] = useState(0)
  const drawer = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    try { localStorage.setItem("theme", light ? "light" : "dark") } catch { /* Private browser */ }
  }, [light])

  function focus() { requestAnimationFrame(() => input.current?.focus()) }
  function select(id?: string) {
    chat.select(id)
    setDraftId(n => n + 1)
    drawer.current?.close()
    focus()
  }

  useEffect(() => {
    const resize = () => setMobile(narrow.matches)
    function shortcut(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault()
        select()
      }
    }
    narrow.addEventListener("change", resize)
    window.addEventListener("keydown", shortcut)
    return () => {
      narrow.removeEventListener("change", resize)
      window.removeEventListener("keydown", shortcut)
    }
  })

  const sidebar = <Sidebar chats={chat.chats} active={chat.active} mobile={mobile} select={select}
    close={() => mobile ? drawer.current?.close() : setCollapsed(true)} remove={chat.remove} />
  function send(value: string) {
    void chat.send(value)
    focus()
  }
  const empty = !chat.turns.length
  return <div className={"app flex " + (light ? "light" : "dark")}>
    {mobile ? <dialog ref={drawer} aria-label="Portfolio menu" onClick={e => {
      if (e.target === e.currentTarget) drawer.current?.close()
    }}>{sidebar}</dialog> : !collapsed && sidebar}
    <main className="relative flex flex-col flex-1 min-w-0 isolate">
      {empty && <Landscape light={light} />}
      <header className="top flex items-center">
        {(mobile || collapsed) && <button className="icon" aria-label="Open sidebar"
          onClick={() => mobile ? drawer.current?.showModal() : setCollapsed(false)}>
          {mobile ? <Menu /> : <PanelLeftOpen />}</button>}
        {(mobile || collapsed) && <button className="icon" onClick={() => select()} aria-label="New chat">
          <SquarePen />
        </button>}
        <div className="status ml-auto flex items-center"><i />{profile.status}</div>
        <button className="icon theme" aria-label={light ? "Use dark theme" : "Use light theme"} onClick={() => setLight(!light)}>
          {light ? <Moon /> : <Sun />}
        </button>
      </header>
      {empty ? <div className="welcome">
        <div className="greeting text-center">
          <div className="mascot"><img src="/bot.svg" alt="" width="112" height="112" /></div>
          <h1>Hi, I’m <span>{profile.name.split(" ")[0]}</span>.</h1>
          <p>Ask me anything about my work.</p>
          <SuggestionChips send={send} />
        </div>
      </div> : <MessageList key={chat.active} turns={chat.turns} busy={chat.busy} />}
      <ChatInput key={draftId} input={input} busy={chat.busy} send={send} stop={() => { chat.stop(); focus() }} />
    </main>
  </div>
}
