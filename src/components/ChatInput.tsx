import { ArrowUp, Square } from "lucide-react"
import { useLayoutEffect, useState, type RefObject } from "react"
import { maxQuestion } from "../chat"

interface Props {
  input: RefObject<HTMLTextAreaElement | null>
  busy: boolean
  send: (value: string) => void
  stop: () => void
}

export default function ChatInput({ input, busy, send, stop }: Props) {
  const [value, setValue] = useState("")
  useLayoutEffect(() => {
    const el = input.current
    if (el) {
      el.style.height = "auto"
      el.style.height = el.scrollHeight + "px"
    }
  }, [value, input])

  function submit() {
    if (busy || !value.trim()) return
    send(value)
    setValue("")
  }

  return <footer className="composer">
    <form onSubmit={event => { event.preventDefault(); submit() }}>
      <textarea rows={1} ref={input} placeholder="Ask me anything..." aria-label="Ask about Sagar" maxLength={maxQuestion}
        value={value} onChange={e => setValue(e.target.value)}
        onKeyDown={event => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault()
            submit()
          }
        }} />
      {busy ? <button key="stop" className="send" type="button" aria-label="Stop generating" onClick={stop}><Square size={16} fill="currentColor" /></button>
        : <button key="send" className="send" type="submit" aria-label="Send message" disabled={!value.trim()}><ArrowUp size={23} strokeWidth={2.3} /></button>}
    </form>
    <div className="hint">{value.length > 400 ? <span role="status">{value.length} / {maxQuestion} characters</span> :
      <><kbd>Enter</kbd> to send <span>·</span> <kbd>Shift + Enter</kbd> for a new line</>}</div>
  </footer>
}
