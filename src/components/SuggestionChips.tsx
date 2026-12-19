import { BriefcaseBusiness, FolderKanban, GraduationCap, Layers3, Mail } from "lucide-react"

const suggestions = [
  [FolderKanban, "Show me your projects", "Show me your best projects", "Projects"],
  [BriefcaseBusiness, "Work experience", "What’s your work experience?", "Experience"],
  [Layers3, "Your tech stack", "What’s your tech stack?", "Tech stack"],
  [GraduationCap, "Where did you study?", "Tell me about your education", "Education"],
  [Mail, "Get in touch", "How can I contact you?", "Contact"],
] as const

export default function SuggestionChips({ send }: { send: (value: string) => void }) {
  return <div className="suggestions" role="group" aria-label="Suggested questions">
    {suggestions.map(([Icon, title, question, short]) =>
      <button key={title} title={question} onClick={() => send(question)}>
        <Icon aria-hidden /><span className="long">{title}</span><span className="short">{short}</span>
      </button>)}
  </div>
}
