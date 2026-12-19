import { useEffect, useRef, useState } from "react"

// TypeScript's DOM library includes the result types but not the recognizer.
interface Recognizer {
  lang: string
  interimResults: boolean
  continuous: boolean
  onstart: () => void
  onresult: (event: { results: SpeechRecognitionResultList }) => void
  onerror: (event: { error: string }) => void
  onend: () => void
  start(): void
  stop(): void
  abort(): void
}

type RecognitionWindow = Window & {
  SpeechRecognition?: new () => Recognizer
  webkitSpeechRecognition?: new () => Recognizer
}

const errors: Record<string, string> = {
  "not-allowed": "Microphone access is blocked. Allow it in your browser or type your question.",
  "service-not-allowed": "Your browser blocked voice input. You can still type your question.",
  "audio-capture": "No microphone available. Check your microphone or type your question.",
  "no-speech": "No speech detected. Tap the mic to try again.",
  network: "Voice input couldn’t connect. Try again or type your question.",
}

export function useDictation(setValue: (text: string) => void, busy: boolean) {
  const active = useRef<Recognizer | null>(null)
  const [status, setStatus] = useState<"idle" | "starting" | "listening" | "stopping">("idle")
  const [error, setError] = useState("")

  function cancel() {
    const recognition = active.current
    active.current = null
    recognition?.abort()
    setStatus("idle")
    setError("")
  }

  useEffect(() => {
    if (busy) cancel()
  }, [busy])

  useEffect(() => {
    const hide = () => { if (document.hidden) cancel() }
    document.addEventListener("visibilitychange", hide)
    return () => {
      document.removeEventListener("visibilitychange", hide)
      const recognition = active.current
      active.current = null
      recognition?.abort()
    }
  }, [])

  function toggle(draft: string) {
    const browser = window as RecognitionWindow
    const Recognition = browser.SpeechRecognition ?? browser.webkitSpeechRecognition
    if (!Recognition) {
      setError("Voice input isn’t supported in this browser. Try Chrome or type your question.")
      return
    }
    try {
      if (active.current) {
        if (status === "starting") return cancel()
        setStatus("stopping")
        active.current.stop()
        return
      }
      const recognition = new Recognition()
      active.current = recognition
      setError("")
      setStatus("starting")
      recognition.lang = navigator.language.startsWith("en") ? navigator.language : "en-IN"
      recognition.interimResults = true
      recognition.continuous = false
      recognition.onstart = () => {
        if (active.current === recognition) setStatus("listening")
      }
      recognition.onresult = ({ results }) => {
        if (active.current !== recognition) return
        // Interim words can change. Rebuild this session's text without duplicating them.
        const words = Array.from(results, result => result[0].transcript.trim()).join(" ").trim()
        const space = draft && words && !/\s$/.test(draft) ? " " : ""
        setValue(draft + space + words)
      }
      recognition.onerror = event => {
        if (active.current !== recognition) return
        active.current = null
        setStatus("idle")
        setError(errors[event.error] ?? "Voice input stopped. Try again or type your question.")
      }
      recognition.onend = () => {
        if (active.current !== recognition) return
        active.current = null
        setStatus("idle")
      }
      recognition.start()
    } catch {
      cancel()
      setError("Couldn’t start voice input. Check your microphone or type your question.")
    }
  }

  return { status, error, toggle, cancel }
}
