import { BriefcaseBusiness, FolderGit2, GraduationCap, Layers3, Mail, UserRound } from "lucide-react"

const suggestions = [
  [UserRound, "About me", "Tell me about yourself", "purple"],
  [BriefcaseBusiness, "Experience", "What’s your work experience?", "blue"],
  [FolderGit2, "Projects", "Show me your best projects", "amber"],
  [Layers3, "Tech stack", "What’s your tech stack?", "mint"],
  [GraduationCap, "Education", "Tell me about your education", "pink"],
  [Mail, "Contact", "How can I contact you?", "sky"],
] as const

export default function SuggestionChips({ send }: { send: (value: string) => void }) {
  return <div className="suggestions" role="group" aria-label="Suggested questions">
    {suggestions.map(([Icon, title, question, color]) =>
      <button key={title} title={question} onClick={() => send(question)}>
        <Icon className={color} size={17} aria-hidden />{title}
      </button>)}
  </div>
}
