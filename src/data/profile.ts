const github = "https://github.com/sagarchaurasia176"
const email = "sagarchaurasia176@gmail.com"
const resumeId = "1YU51mkgsAg1JA8RTSgJnyxJ5yj0e64Pj"

export interface Project {
  name: string
  summary: string
  stack: string[]
  url: string
  source?: string
}

export interface Experience {
  company: string
  role: string
  location: string
  dates: string
  highlights: string[]
  project?: Project
  stack: string[]
}

const wallx: Project = {
  name: "WallX",
  summary: "A paint sales, product management and rewards platform used by 500+ painters. I built and deployed the Admin and Dealer dashboards and integrated 12 REST APIs across the Admin, Dealer and Painter modules.",
  stack: ["React.js", "TypeScript", "REST APIs", "Docker", "GitHub Actions", "Nginx"],
  url: "https://wallxtexture.com/",
}

const incruit: Project = {
  name: "Incruit Consulting",
  summary: "A recruitment platform with Student and Admin dashboards. I integrated REST APIs and used WebSockets to sign out blocked students immediately.",
  stack: ["React.js", "TypeScript", "JavaScript", "Tailwind CSS", "WebSockets", "REST APIs"],
  url: "https://incruitconsulting.com/",
}

const projects: Project[] = [
  wallx,
  {
    name: "LeetScope",
    summary: "A Chrome extension that uses the Gemini AI API to analyze the time and space complexity of code on coding platforms.",
    stack: ["React.js", "TypeScript", "Gemini AI API", "Chrome API", "Webpack"],
    url: "https://leetscope.dev-saga.in/",
    source: github + "/LeetScope-CodeAnalyzer-chrome-extension",
  },
  {
    // TODO: Confirm whether Topicflow is the new name for VideoMind or a separate project.
    name: "VideoMind (topicflow.dev-saga.in)",
    summary: "A YouTube analysis tool that lets learners ask questions about a video, explore mind maps and interact by voice.",
    stack: ["Next.js", "MongoDB", "Prisma", "Claude API"],
    url: "https://topicflow.dev-saga.in/",
    source: github + "/Vid-Intel.ai",
  },
  incruit,
  {
    name: "DSA Revision Buddy",
    summary: "A Chrome extension for tracking data structures and algorithms questions and scheduling practice reminders with Chrome notifications.",
    stack: ["React.js", "TypeScript", "Chrome API"],
    url: "https://drbuddy.dev-saga.in/",
    source: github + "/DSA_REV_BUDDY_Chorme_Extensiom",
  },
]

const experience: Experience[] = [
  {
    company: "WallX",
    role: "Freelance Full-Stack Developer",
    location: "Bhopal, remote",
    dates: "Sep 2026 – Nov 2026",
    project: wallx,
    stack: wallx.stack,
    highlights: [
      wallx.summary,
      "Improved frontend performance by 30% and reduced deployment time by 40% with automated releases.",
      "Used Cursor and Claude to build components.",
    ],
  },
  {
    company: "Wyreflow Technology",
    role: "Frontend Engineering Intern",
    location: "Bhopal, remote",
    dates: "Jun 2026 – Sep 2026",
    project: incruit,
    stack: incruit.stack,
    highlights: [
      incruit.summary,
      "Built reusable, responsive components and limited applications to one pending job at a time for paid students.",
    ],
  },
  {
    company: "Volga Infosys",
    role: "Full-Stack Development Intern",
    location: "Punjab, remote",
    dates: "Jul 2025 – Dec 2025",
    stack: ["MERN", "Next.js", "Tailwind CSS", "REST APIs"],
    highlights: [
      "Built a production MERN dashboard so HR, Admin and Marketing teams could manage website content directly.",
      "Worked on authentication, role-based access control and REST API integrations.",
      "Migrated a PHP site to Next.js and Tailwind CSS, improving load speed by 45%.",
    ],
  },
]

export const profile = {
  name: "Sagar Chaurasia",
  title: "Full Stack Developer",
  origin: "Bihar",
  base: "Delhi, India",
  bio: "I build web apps from the interface to deployment. I have 1+ year of experience working on dashboards, REST APIs and Chrome extensions.",
  // TODO: Add an exact joining date or notice period and work location preferences.
  status: "Open to work",
  targets: "I'm looking for fresher or junior software engineering roles, especially MERN stack and full-stack development.",
  email,
  phone: "+91 7988595603",
  links: {
    portfolio: "https://sagar-sde.dev-saga.in/",
    github,
    linkedin: "https://www.linkedin.com/in/sagarchaurasia74/",
    leetcode: "https://leetcode.com/u/chaurasiasagar/",
    resume: "https://drive.google.com/uc?export=download&id=" + resumeId,
    blog: "https://dops.dev-saga.in/",
  },
  writing: ["Chrome extension development", "Dockerizing MERN apps", "Gemini in Next.js", "React performance", "Jenkins CI/CD", "YouTube distraction blocker"],
  education: [
    "B.Tech in Computer Science, Jain University, Bangalore (Sep 2023 – Jun 2026). CGPA 8.83.",
    "Diploma in Computer Science and Engineering, Gulzar Group of Institutes (Jul 2020 – Sep 2023).",
  ],
  skills: {
    Frontend: ["React.js", "Next.js", "TypeScript", "JavaScript", "HTML", "CSS", "Tailwind CSS", "Redux Toolkit", "Chrome extensions"],
    Backend: ["Node.js", "Express.js", "Nest.js", "REST APIs", "WebSockets", "MongoDB", "PostgreSQL", "Prisma", "Firebase"],
    Deployment: ["Docker", "GitHub Actions CI/CD", "Nginx", "Jenkins", "AWS", "Azure", "Vercel", "Linux"],
    Tools: ["Git", "GitHub", "VS Code", "Cursor", "Claude", "basic generative AI and API integration"],
  },
  projects,
  experience,
}
