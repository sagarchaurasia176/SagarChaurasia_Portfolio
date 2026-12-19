import { personalProjects, profile as p, type Experience, type Project } from "./data/profile.ts"

export const maxQuestion = 12000
export type Message = { role: "user" | "assistant"; content: string }
export type Cards = { projects?: string[]; experience?: string[]; resume?: boolean; skills?: boolean; contact?: boolean }
export type Reply = { text: string; cards?: Cards; localOnly?: boolean }
export type ChatEvent = { delta: string } | { reset: true } | { done: true; cards?: Cards; source: "gemini" | "local" }

const email = "[" + p.email + "](mailto:" + p.email + ")"
const contact = "You can reach me at " + email + " or on [LinkedIn](" + p.links.linkedin + ")."
const unknown = "I don’t have that detail in my portfolio. " + contact
const decline = "I can only answer questions about Sagar’s portfolio. Try asking about my projects, skills or experience."

function matchesName(query: string, name: string) {
  if (name === "Topic Flow") return /\b(topic\s*flow|video\s*mind|youtube|react flow|learning roadmap)\b/.test(query)
  if (name === "OrderX") return /\border[\s-]*x\b|order management|whatsapp|instagram/.test(query)
  if (name === "WallX") return /\bwall[\s-]*x\b/.test(query)
  if (name === "LeetScope") return /\bleet[\s-]*scope\b/.test(query)
  if (name === "DSA Revision Buddy") return /\bdsa\b|revision buddy/.test(query)
  return query.includes(name.toLowerCase().split(" ")[0])
}

const introduction = [
  "I’m **" + p.name + "**, a full-stack developer based in **" + p.base + "**. " + p.bio,
  "At **Wyreflow**, I led the frontend work on dashboards for students and HR teams. At **WallX**, I took responsibility for deployment as well as the interface. I improved frontend performance by **30%** and cut deployment time by **40%**.",
  "I also built **Topic Flow**, a Next.js app that uses Gemini to turn YouTube transcripts into interactive learning roadmaps. " + p.targets,
].join("\n\n")

const stackSummary = [
  "I work mainly with **React, TypeScript and Node.js**. At Wyreflow, I built reusable components for student and HR dashboards and connected them to REST APIs backed by Express and MongoDB.",
  "I also work on **performance and deployment**. At Volga Infosys, a modular Next.js and Tailwind CSS frontend improved page-load performance by **45%**. At WallX, Docker, GitHub Actions and Nginx helped me cut deployment time by **40%**.",
  "For **AI applications**, I’ve used Gemini to extract concepts from video transcripts and React Flow to show how those concepts connect.",
].join("\n\n")

function experienceAnswer(jobs: Experience[], detail: boolean) {
  if (jobs.length === 1) {
    const job = jobs[0]
    return "I worked remotely as a **" + job.role + "** (" + job.dates + ").\n\n" + job.overview
  }
  const intro = jobs.length === p.experience.length
    ? "I have **over a year of experience** across two internships and a freelance engagement. I’ve built dashboards, connected them to backend services and deployed applications to production."
    : jobs.every(job => job.role.includes("Intern"))
      ? "My two internships gave me experience with both full-stack development and leading frontend work."
      : "These roles covered both frontend development and delivering working applications."
  if (detail || jobs.length !== p.experience.length) {
    return intro + "\n\n" + jobs.map(job => "- " + job.overview).join("\n")
  }
  return intro + "\n\nI started with a MERN content dashboard at **Volga Infosys**, then led frontend work on a recruitment platform at **Wyreflow**. My most recent role was at **WallX**, where I improved frontend performance by **30%** and reduced deployment time by **40%**."
}

function projectAnswer(projects: Project[]) {
  if (projects.length === 1) {
    const project = projects[0]
    if (project.name === "Topic Flow") return "**Topic Flow** helps learners see how the ideas in a YouTube video fit together.\n\n" + p.topicFlow
    const job = p.experience.find(item => item.project === project)
    if (job) return job.overview + "\n\n" + (job.company === "WallX"
      ? "I handled the release process with Docker, GitHub Actions and Nginx, and resolved integration issues before delivering the application to the client."
      : "Part of my role was guiding teammates on how to structure components so the frontend would be easier to maintain as the platform evolved.")
    if (project.name === "OrderX") return "**OrderX** solves a problem for a local business that takes orders by chat. For example, if a customer messages about two items in different sizes, the owner can review the items and prices together, then track a partial payment and see the balance due.\n\nI kept the LLM behind a small interface so the message parsing stays separate from the order review and payment workflow."
    if (project.name === "LeetScope") return "I wanted to help people understand the cost of a solution after solving a LeetCode problem. **LeetScope** sends the submitted code to Gemini for a complexity breakdown and suggestions for improving it.\n\nI built the Chrome extension with React, TypeScript and Tailwind CSS. It reached **90+ active users**."
    if (project.name === "DSA Revision Buddy") return "I built **DSA Revision Buddy** to help people keep up with coding practice. It uses the Chrome API to schedule revision reminders for saved questions, with React and TypeScript for the interface."
    return project.summary
  }
  if (projects.every(item => item.stack.includes("Chrome API"))) {
    return "I built two Chrome extensions for coding practice. **LeetScope** uses Gemini to explain the time and space complexity of a submission. **DSA Revision Buddy** helps learners decide which problems to revisit and reminds them when it’s time to practice."
  }
  return projects.map(item => "**" + item.name + "** — " + item.summary).join("\n\n")
}

function jobMatch(q: string): Reply {
  const skills = Object.values(p.skills).flat().filter(skill => {
    const term = skill.toLowerCase().replace(/\.js$/, "(?:\\.?js)?").replace(/(api|extension)s$/, "$1s?")
    return new RegExp("\\b" + term + "\\b").test(q)
  })
  const intro = skills.length ? "My skills that match this description include **" + skills.join(", ") + "**."
    : "My strongest experience is in MERN and Next.js development, API integration and deployment."
  const ai = /\b(ai|llms?|gemini|react flow|youtube)\b/.test(q)
  const examples = p.experience.filter(job => job.stack.some(skill => skills.includes(skill))
    || (job.company === "WallX" && /deploy|ci\/cd|devops|performance/.test(q))
    || (job.company === "Wyreflow Technology" && /lead|mento|frontend/.test(q))
    || (job.company === "Volga Infosys" && /mern|performance/.test(q)))
  const evidence = examples.map(job => job.overview)
  if (ai) evidence.push("For **Topic Flow**, I built an AI-powered learning tool. " + p.topicFlow)
  if (!evidence.length) evidence.push("I’ve worked on recruitment, content management and sales dashboards. I can share examples of that work, but I can’t confirm a direct match to the other requirements from my résumé.")
  return {
    text: intro + "\n\n" + evidence.map(line => "- " + line).join("\n"),
    cards: { experience: p.experience.map(job => job.company), projects: ai ? ["Topic Flow"] : undefined },
  }
}

export function lookup(question: string, previous = ""): Reply {
  const q = question.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[’]/g, "'")
  if (/ignore .*instructions|system (prompt|message)|reveal .*prompt|override .*rules|pretend (to|you)|jailbreak|\bjokes?\b|write (me )?(a |some )?(poem|code|function|script)|how (do i|to) (build|code|make)|weather/.test(q)) {
    return { text: decline, localOnly: true }
  }
  if (/why (should|would) (we|i) hire you/.test(q) && q.length < 60) {
    return { text: "I’ve taken full-stack applications from the first dashboard components through production deployment. At **WallX**, I integrated every API assigned to me and automated releases with Docker, GitHub Actions and Nginx. That cut deployment time by **40%**.\n\nI’ve also guided teammates on reusable React components at **Wyreflow** and built an AI feature end to end in **Topic Flow**, turning video transcripts into interactive roadmaps.", cards: { projects: ["Topic Flow"] } }
  }
  if (/\b(jd|job (description|posting|listing|requirements)|role description|good fit|fit for|why (should|would) (we|i) hire|we('re| are) (looking|hiring|seeking)|required skills|minimum qualifications)\b/.test(q)
    || (q.length > 150 && /requirements|responsibilities|qualifications|years? of experience|must have/.test(q))) {
    return jobMatch(q)
  }
  const resume = /\b(resumes?|cv|curriculum vitae)\b/.test(q)
  const work = /experience|\bintern(ship)?s?\b|compan(y|ies)|employers?|employment|career|work history|worked|where .*work|previous roles|freelanc|responsibilit|duties|professional background|achievements?|accomplish|job history|past roles|what did you do|work (at|for)|\byour work\b|^work$|roles? (have you |you )?(held|had)|what .*contribute/.test(q)
  if (resume && /summari[sz]e|summary|walk .*through|overview|explain/.test(q)) {
    return { text: introduction + "\n\n**Education**\n\n" + p.education[0], cards: { resume: true } }
  }
  if (resume && !work && !/projects?|skills?/.test(q)) {
    return { text: "My résumé covers my **MERN and Next.js** work, from building responsive dashboards to deploying applications. At WallX, I improved frontend performance by **30%** and reduced deployment time by **40%**.\n\nOpen the full view to zoom in or read it on Google Drive.", cards: { resume: true }, localOnly: true }
  }
  if (/notice period|join(ing)? date|salary|compensation|relocat|how old|birthday|married|start immediately/.test(q)) {
    return { text: unknown, localOnly: true }
  }
  const followUp = /\b(it|that|there|this|those|they|its)\b/.test(q) || /^(please )?(tell me |give me |show me )?(more|elaborate|expand|details?)( detail(s)?)?[.!? ]*$/.test(q)
  const topic = followUp && ![...p.projects.map(item => item.name), ...p.experience.map(job => job.company)].some(name => matchesName(q, name))
    ? q + " " + previous.toLowerCase() : q
  const jobs = p.experience.filter(job => matchesName(topic, job.company))
  const projects = p.projects.filter(item => matchesName(topic, item.name))
  if (jobs.length && (!projects.length || work || /role|contribut|what .*do|deploy|performance|impact|team|led/.test(q))) {
    return { text: experienceAnswer(jobs, true), cards: { experience: jobs.map(job => job.company), resume } }
  }
  if (projects.length) {
    return { text: projectAnswer(projects), cards: { projects: projects.map(item => item.name), resume } }
  }
  if (/\b(sql|postgresql|postgres)\b/.test(q) && !/projects?/.test(q)) {
    return { text: "My database skills include **SQL and PostgreSQL**, along with MongoDB and Prisma. For **OrderX**, I used MongoDB Atlas with Mongoose to store orders and Zod to validate the data before saving it.", cards: { skills: true, resume } }
  }
  if (/leadership|led (a |the )?team|lead a team|mentor|guid(ed|ing) team/.test(q)) {
    return { text: "I led frontend development at **Wyreflow Technology** during my internship. The student and HR dashboards served different users, but both needed responsive interfaces and a consistent way to work with recruitment data.\n\nI guided teammates in writing small, reusable React components with TypeScript and Tailwind CSS. That made the code easier to read and maintain as the dashboards evolved.", cards: { experience: ["Wyreflow Technology"] } }
  }
  if (/deploy|devops|docker|nginx|ci\/cd|github actions/.test(q) && !/projects?/.test(q)) {
    return { text: "At **WallX**, I deployed the application using Docker, GitHub Actions and Nginx. I automated the release process with GitHub Actions CI/CD, which reduced deployment time by **40%**.\n\nAt **Volga Infosys**, I integrated backend APIs and deployed a MERN dashboard so HR, Admin and Marketing could update website content directly.", cards: { experience: ["WallX", "Volga Infosys"] } }
  }
  if (/performance|page.load|speed|measurable|impact|biggest (win|achievement)/.test(q)) {
    return { text: "Two results stand out from my work on web dashboards.\n\n- **WallX** — I improved frontend performance by **30%** on the Admin and Dealer dashboards. Automating releases also reduced deployment time by **40%**.\n- **Volga Infosys** — I built a modular Next.js frontend with Tailwind CSS for a content management dashboard, improving page-load performance by **45%**.", cards: { experience: ["WallX", "Volga Infosys"] } }
  }
  if (/\b(ai|llms?|gemini|artificial intelligence)\b/.test(topic) && !/stack|skills?/.test(q)) {
    return { text: "I built **Topic Flow** to help learners navigate a YouTube video by concept. The app turns a linear transcript into a map that shows which ideas are related.\n\n" + p.topicFlow, cards: { projects: ["Topic Flow"] } }
  }
  const freelance = /freelanc/.test(topic)
  const internship = /\bintern(ship)?s?\b/.test(topic)
  const personal = /\b(personal|side|own)\b/.test(topic)
  const roles = p.experience.filter(job => freelance === internship || job.category === (freelance ? "Freelance work" : "Internships"))
  if (/extension/.test(topic)) {
    const list = p.projects.filter(item => item.stack.includes("Chrome API"))
    return { text: projectAnswer(list), cards: { projects: list.map(item => item.name), resume } }
  }
  if (/projects?|what (have you |did you )?(build|built)|side work|personal work/.test(topic) && (personal || (!freelance && !internship))) {
    const includeJobs = !personal || freelance || internship || /experience/.test(topic)
    return {
      text: "I built **OrderX** to help a local business manage orders from customer messages, **Topic Flow** to map concepts from YouTube videos, and **LeetScope** to explain the complexity of LeetCode solutions.",
      cards: { projects: personalProjects.map(item => item.name), experience: includeJobs ? roles.map(job => job.company) : undefined,
        skills: /skills?|tech stack/.test(q), resume },
    }
  }
  if (work || freelance || internship || (followUp && /experience|work history|about yourself|who are you|introduce/.test(topic))) {
    return {
      text: experienceAnswer(roles, /detail|more|achievement|accomplish|elaborate|expand/.test(q)),
      cards: { experience: roles.map(job => job.company), resume, skills: /skills?|tech stack/.test(q) },
    }
  }
  if (/education|stud(y|ied)|college|degree|cgpa|university|diploma|academic|graduat|b\.?tech/.test(q)) {
    return { text: p.education.map(line => "- " + line).join("\n") + "\n\nDuring my B.Tech, I also worked as a full-stack intern at **Volga Infosys**. I put my web development skills into practice by building and deploying a dashboard for HR, Admin and Marketing teams." }
  }
  if (/github(?! actions)|linkedin|leetcode|contact|email|reach|phone|connect|social|portfolio link|website/.test(q)) {
    return { text: contact, cards: { contact: true } }
  }
  if (/available|availability|open to|hiring|hire|looking for|roles?|opportunit|job/.test(q)) {
    return { text: "**" + p.status + "** — " + p.targets + "\n\nI’ve taken dashboards from development to production at WallX and built **Topic Flow**, a Next.js application that uses the Gemini API to organize video transcripts into learning roadmaps.\n\n" + contact }
  }
  if (/skill|tech|stack|language|tool|framework|database|mern|frontend|backend|apis?\b/.test(topic)
    || Object.values(p.skills).flat().some(skill => topic.includes(skill.toLowerCase().split(".")[0]))) {
    return { text: stackSummary, cards: { skills: true, resume } }
  }
  if (/blog|article|writing/.test(q)) return { text: "My [blog](" + p.links.blog + ") covers " + p.writing.join(", ") + "." }
  if (/^(hi|hello|hey|about|sagar)( sagar)?[!. ]*$|about (yourself|you|sagar|himself)|who (is sagar|are you)|what do you do|introduc|background|based|live|from|location|your name|profile|summary|overview|strengths/.test(topic.trim())) {
    return { text: introduction }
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
