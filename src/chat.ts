import { profile as p } from "./data/profile.ts"

export const maxQuestion = 500
export type Message = { role: "user" | "assistant"; content: string }
export type Cards = { projects?: string[]; experience?: string[] }
export type Reply = { text: string; cards?: Cards; localOnly?: boolean }
export type ChatEvent = { delta: string } | { reset: true } | { done: true; cards?: Cards }

const email = "[" + p.email + "](mailto:" + p.email + ")"
const contact = "You can reach me at " + email + " or on [LinkedIn](" + p.links.linkedin + ")."
const unknown = "I don’t have that detail in my portfolio. " + contact
const decline = "I can only answer questions about Sagar’s portfolio. Try asking about my projects, skills or experience."

function matchesName(query: string, name: string) {
  return query.includes(name.toLowerCase().split(" ")[0])
}

export function lookup(question: string, previous = ""): Reply {
  const q = question.toLowerCase().replace(/[’]/g, "'")
  if (/ignore .*instructions|system (prompt|message)|reveal .*prompt|override .*rules|pretend (to|you)|jailbreak|\bjokes?\b|write (me )?(a |some )?(poem|code|function|script)|how (do i|to) (build|code|make)|weather/.test(q)) {
    return { text: decline, localOnly: true }
  }
  if (/notice period|join(ing)? date|salary|compensation|relocat|how old|birthday|married|start immediately/.test(q)) {
    return { text: unknown, localOnly: true }
  }
  const followUp = /\b(it|that|there|this|more|those|they|its)\b/.test(q)
  const topic = followUp && !p.projects.some(item => matchesName(q, item.name)) ? q + " " + previous.toLowerCase() : q
  const jobs = p.experience.filter(job => matchesName(topic, job.company))
  const projects = p.projects.filter(item => matchesName(topic, item.name)
    || (item.name.includes("topicflow") && /topic ?flow|video mind/.test(topic))
    || (item.name.includes("Buddy") && /revision buddy/.test(topic))
    || (item.name === "LeetScope" && /leet scope/.test(topic)))
  if (jobs.length && (!projects.length || /role|experience|intern|freelance|work at/.test(q))) {
    return { text: jobs.map(job => "I worked at **" + job.company + "** as a " + job.role + ".").join(" "), cards: { experience: jobs.map(job => job.company) } }
  }
  if (projects.length) {
    return { text: "Here’s what I built for **" + projects.map(item => item.name).join(" and ") + "**.", cards: { projects: projects.map(item => item.name) } }
  }
  if (/project|what (have you |did you )?(build|built)|show .*work|extension|side work/.test(q)) {
    const list = /extension/.test(q) ? p.projects.filter(item => item.stack.includes("Chrome API")) : p.projects
    return { text: "Here are some of my projects. You can explore each one using the links below.", cards: { projects: list.map(item => item.name) } }
  }
  if (/experience|intern|companies|employers?|career|work history|worked|where .*work|previous roles|freelanc/.test(q)) {
    const list = /freelanc/.test(q) ? p.experience.filter(job => job.role.includes("Freelance"))
      : /intern/.test(q) ? p.experience.filter(job => job.role.includes("Intern")) : p.experience
    return { text: "Here’s my work experience, starting with the most recent role.", cards: { experience: list.map(job => job.company) } }
  }
  if (/education|stud(y|ied)|college|degree|cgpa|university|diploma|academic|graduat|b\.?tech/.test(q)) {
    return { text: p.education.map(line => "- " + line).join("\n") }
  }
  if (/resume|résumé|\bcv\b/.test(q)) return { text: "[Download my resume](" + p.links.resume + ")" }
  if (/github(?! actions)|linkedin|leetcode|contact|email|reach|phone|connect|social|portfolio link|website/.test(q)) {
    return { text: contact + "\n\n" + p.phone + "\n\n[GitHub](" + p.links.github + ") · [LeetCode](" + p.links.leetcode + ") · [Portfolio](" + p.links.portfolio + ")" }
  }
  if (/available|availability|open to|hiring|hire|looking for|roles?|opportunit|job/.test(q)) {
    return { text: "**" + p.status + "** — " + p.targets + "\n\n" + contact }
  }
  if (/skill|tech|stack|language|tool|framework|database|devops|mern|\bai\b/.test(q)
    || Object.values(p.skills).flat().some(skill => q.includes(skill.toLowerCase().split(".")[0]))) {
    return { text: Object.entries(p.skills).map(([group, skills]) => "- **" + group + "** — " + skills.join(", ")).join("\n") }
  }
  if (/blog|article|writing/.test(q)) return { text: "My [blog](" + p.links.blog + ") covers " + p.writing.join(", ") + "." }
  if (/^(hi|hello|hey|about)[!. ]*$|about (yourself|you|sagar)|who (is sagar|are you)|what do you do|introduce|background|based|live|from|location|your name/.test(q)) {
    return { text: "I’m **" + p.name + "**, a " + p.title + " from " + p.origin + ", based in " + p.base + ". " + p.bio + "\n\n" + p.targets }
  }
  return { text: /sagar|your|you|his|he |him/.test(q) ? unknown : decline }
}

// Both the Gemini endpoint and the portfolio stream send one JSON data line per event.
export async function* dataLines(stream: ReadableStream<Uint8Array>) {
  const reader = stream.pipeThrough(new TextDecoderStream()).getReader()
  let pending = ""
  try {
    while (true) {
      const { done, value } = await reader.read()
      pending += done ? "\n" : value
      const lines = pending.split("\n")
      pending = lines.pop() ?? ""
      for (const line of lines) {
        if (line.startsWith("data:")) yield line.slice(5).trim()
      }
      if (done) break
    }
  } finally {
    await reader.cancel()
  }
}
