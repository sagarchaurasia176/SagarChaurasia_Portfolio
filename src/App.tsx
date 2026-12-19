import { Menu, Moon, PanelLeftOpen, Sparkles, SquarePen, Sun, X } from "lucide-react"
import { lazy, Suspense, useEffect, useRef, useState } from "react"
import { useChat } from "./useChat"
import Sidebar from "./components/Sidebar"
import ChatInput from "./components/ChatInput"
import MessageList from "./components/MessageList"
import SuggestionChips from "./components/SuggestionChips"
import Landscape from "./components/Landscape"
import ProfileCard from "./components/ProfileCard"

const Resume = lazy(() => import("./components/Resume"))
const narrow = matchMedia("(max-width: 800px)")

export default function ChatLayout() {
  const chat = useChat()
  const [light, setLight] = useState(() => {
    try { return localStorage.getItem("theme") === "light" } catch { return false }
  })
  const [mobile, setMobile] = useState(narrow.matches)
  const [collapsed, setCollapsed] = useState(false)
  const [draftId, setDraftId] = useState(0)
  const [reading, setReading] = useState(false)
  const drawer = useRef<HTMLDialogElement>(null)
  const viewer = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const empty = !chat.turns.length

  useEffect(() => {
    try { localStorage.setItem("theme", light ? "light" : "dark") } catch { /* Private browser */ }
  }, [light])

  function resume() {
    drawer.current?.close()
    setReading(true)
    viewer.current?.showModal()
  }

  useEffect(() => {
    if (new URLSearchParams(location.search).has("resume")) {
      resume()
      history.replaceState(null, "", "/")
    }
  }, [])

  function focus() { requestAnimationFrame(() => input.current?.focus({ preventScroll: true })) }
  function select(id?: string) {
    chat.select(id)
    setDraftId(n => n + 1)
    drawer.current?.close()
    focus()
  }

  useEffect(() => {
    const resize = () => setMobile(narrow.matches)
    function shortcut(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey) && !viewer.current?.open) {
        event.preventDefault()
        if (mobile) drawer.current?.showModal()
        else setCollapsed(false)
        requestAnimationFrame(() => search.current?.select())
      }
    }
    narrow.addEventListener("change", resize)
    window.addEventListener("keydown", shortcut)
    return () => {
      narrow.removeEventListener("change", resize)
      window.removeEventListener("keydown", shortcut)
    }
  }, [mobile])

  function send(value: string) {
    drawer.current?.close()
    void chat.send(value)
    if (!mobile) focus()
  }

  const sidebar = <Sidebar chats={chat.chats} active={chat.active} mobile={mobile} select={select}
    search={search} send={send} resume={resume} busy={chat.busy}
    close={() => mobile ? drawer.current?.close() : setCollapsed(true)} remove={chat.remove} />
  const composer = <ChatInput key={draftId} input={input} busy={chat.busy} send={send} stop={() => { chat.stop(); focus() }} />
  return <div className={"app flex " + (light ? "light" : "dark")}>
    {mobile ? <dialog className="drawer" ref={drawer} aria-label="Portfolio menu" onClick={e => {
      if (e.target === e.currentTarget) drawer.current?.close()
    }}>{sidebar}</dialog> : !collapsed && sidebar}
    <main className="relative flex flex-col flex-1 min-w-0 isolate">
      {empty && <Landscape light={light} />}
      <header className="top flex items-center">
        {(mobile || collapsed) && <>
          <button className="icon" aria-label="Open sidebar" onClick={() => mobile ? drawer.current?.showModal() : setCollapsed(false)}>
            {mobile ? <Menu /> : <PanelLeftOpen />}</button>
          <button className="icon" onClick={() => select()} aria-label="New chat"><SquarePen /></button>
        </>}
        <button className="icon theme ml-auto" aria-label={light ? "Use dark theme" : "Use light theme"} onClick={() => setLight(!light)}>
          {light ? <Moon /> : <Sun />}
        </button>
      </header>
      {empty ? <div className="welcome">
        <div className="home">
          <div className="greeting">
            <p>Welcome to my workspace.</p>
            <h1><Sparkles aria-hidden />What would you like to explore?</h1>
          </div>
          {composer}
          <SuggestionChips send={send} />
          <ProfileCard resume={resume} />
        </div>
      </div> : <>
        <MessageList key={chat.active} turns={chat.turns} busy={chat.busy} resume={resume} />
        {composer}
      </>}
    </main>
    <dialog ref={viewer} className="viewer" aria-label="Sagar Chaurasia’s resume" onClose={() => setReading(false)}
      onClick={event => { if (event.target === event.currentTarget) viewer.current?.close() }}>
      <div className="reader">
        <button className="icon close" aria-label="Close resume" onClick={() => viewer.current?.close()}><X /></button>
        {reading && <Suspense fallback={<p role="status">Opening résumé…</p>}><Resume /></Suspense>}
      </div>
    </dialog>
  </div>
}
