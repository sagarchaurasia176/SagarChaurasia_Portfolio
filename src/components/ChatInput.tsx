import { ArrowUp, AtSign, CornerDownLeft, Mic, Square } from "lucide-react"
import { useLayoutEffect, useState, type RefObject } from "react"
import { maxQuestion } from "../chat"
import { profile } from "../data/profile"
import { useDictation } from "../useDictation"

interface Props {
  input: RefObject<HTMLTextAreaElement | null>
  busy: boolean
  send: (value: string) => void
  stop: () => void
}

export default function ChatInput({ input, busy, send, stop }: Props) {
  const [value, setValue] = useState("")
  const [selected, setSelected] = useState(0)
  const [open, setOpen] = useState(false)
  const voice = useDictation(setValue, busy)
  const recording = voice.status !== "idle"
  const micLabel = recording ? "Stop voice input" : "Start voice input"
  const tooLong = value.length > maxQuestion
  const mention = value.match(/(?:^|\s)@([^@\n]*)$/)
  const options = open && mention ? profile.projects.filter(p => p.name.toLowerCase().startsWith(mention[1].toLowerCase())) : []
  useLayoutEffect(() => {
    const el = input.current
    if (el) {
      el.style.height = "auto"
      el.style.height = el.scrollHeight + "px"
    }
  }, [value, input])

  function insert(name: string) {
    setValue(value.slice(0, value.lastIndexOf("@") + 1) + name + " ")
    setOpen(false)
    input.current?.focus()
  }

  function submit() {
    if (busy || tooLong || !value.trim()) return
    voice.cancel()
    send(value)
    setValue("")
    setOpen(false)
  }

  return <footer className="composer">
    <form onSubmit={event => { event.preventDefault(); submit() }}>
      <textarea rows={1} ref={input} placeholder="Ask about my work or paste a job description…" aria-label="Ask about Sagar"
        aria-invalid={tooLong} aria-describedby="input-hint"
        value={value} onChange={e => { voice.cancel(); setValue(e.target.value); setOpen(true); setSelected(0) }}
        aria-controls={options.length ? "projects" : undefined} aria-activedescendant={options.length ? "project-" + selected : undefined}
        onBlur={() => setOpen(false)}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return
          if (event.key === "Escape" && recording) { voice.cancel(); return }
          if (options.length) {
            if (event.key === "Escape") { setOpen(false); return }
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault()
              setSelected((selected + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length)
              return
            }
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault()
              insert(options[selected].name)
              return
            }
          }
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault()
            submit()
          }
        }} />
      {!busy && <button className="icon mic" type="button" aria-label={micLabel} aria-pressed={recording}
        title={micLabel} disabled={voice.status === "stopping"}
        onClick={() => { setOpen(false); voice.toggle(value) }}
        onKeyDown={e => { if (e.key === "Escape") voice.cancel() }}>
        {recording ? <Square size={16} fill="currentColor" /> : <Mic />}
      </button>}
      {busy ? <button key="stop" className="send" type="button" aria-label="Stop generating" onClick={stop}><Square size={16} fill="currentColor" /></button>
        : <button key="send" className="send" type="submit" aria-label="Send message" disabled={!value.trim() || tooLong}><ArrowUp size={21} strokeWidth={2.3} /></button>}
      {!!options.length && <div className="mentions" role="listbox" id="projects" aria-label="Projects">
        {options.map((p, i) => <button key={p.name} tabIndex={-1} id={"project-" + i} role="option" type="button"
          aria-selected={selected === i} onMouseDown={e => e.preventDefault()} onClick={() => insert(p.name)}>{p.name}</button>)}
      </div>}
    </form>
    <div className="hint" id="input-hint">{tooLong ? <span role="alert">Remove {value.length - maxQuestion} characters to send.</span>
      : voice.error ? <span role="alert">{voice.error}</span>
      : recording ? <span role="status" className="voice-status">{voice.status === "starting" ? "Starting microphone…" :
        voice.status === "stopping" ? "Finishing…" : "Listening… Tap the square to stop."}</span>
      : value.length > 500 ? <span role="status">{value.length} / {maxQuestion} characters</span>
      : <><kbd><AtSign aria-label="@" /></kbd> Mention a project <span>·</span> <kbd><CornerDownLeft />Enter</kbd> to send</>}</div>
  </footer>
}
