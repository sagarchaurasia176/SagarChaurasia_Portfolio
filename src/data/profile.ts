const github = "https://github.com/sagarchaurasia176"
const email = "sagarchaurasia176@gmail.com"

export interface Project {
  name: string
  summary: string
  highlights?: string[]
  stack: string[]
  url: string
  source?: string
}

export interface Experience {
  company: string
  category: "Freelance work" | "Internships"
  role: string
  location: string
  dates: string
  overview: string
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
  summary: "I built responsive dashboards for students and HR teams on a recruitment platform. I connected the React components to REST APIs backed by Node.js, Express.js and MongoDB, and helped the frontend team share components across the two dashboards.",
  stack: ["React.js", "TypeScript", "JavaScript", "Tailwind CSS", "Node.js", "Express.js", "MongoDB", "REST APIs"],
  url: "https://incruitconsulting.com/",
}

export const personalProjects: Project[] = [
  {
    name: "OrderX",
    summary: "I built an order management platform for a local business that takes orders through WhatsApp and Instagram. Customers keep using their usual messaging apps, and the owner gets a structured order to review.",
    highlights: [
      "Built the review workflow with Next.js, TypeScript and Tailwind CSS. An LLM turns customer messages into draft orders with item names, sizes and prices.",
      "Added payment tracking so the owner can see how much a customer has paid and what’s still outstanding.",
      "Validated order data with Zod and stored it in MongoDB Atlas using Mongoose.",
      "Restricted access to the owner through Google sign-in with Auth.js.",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "LLM integration", "MongoDB Atlas", "Mongoose", "Zod", "Auth.js"],
    url: "https://orderx.dev-saga.in/",
  },
  {
    name: "Topic Flow",
    summary: "I built a Next.js app that turns a YouTube video into an interactive learning roadmap.",
    highlights: [
      "Used the YouTube Transcript SDK to retrieve the transcript and Gemini to identify the main concepts and their relationships.",
      "Represented concepts as JSON nodes and connections as edges, then used React Flow to show how beginner topics lead to more advanced ones.",
    ],
    stack: ["Next.js", "YouTube Transcript SDK", "Gemini API", "JSON", "React Flow"],
    url: "https://topicflow.dev-saga.in/",
  },
  {
    name: "LeetScope",
    summary: "I built a Chrome extension that helps people understand the cost of their LeetCode solutions. It reached 90+ active users.",
    highlights: [
      "Built the interface with React, TypeScript and Tailwind CSS so users can review a solution while practicing.",
      "Integrated Gemini to explain time and space complexity and suggest specific ways to improve the submitted code.",
    ],
    stack: ["React.js", "TypeScript", "Tailwind CSS", "Gemini AI API", "Chrome API", "Webpack"],
    url: "https://leetscope.dev-saga.in/",
    source: github + "/LeetScope-CodeAnalyzer-chrome-extension",
  },
]

const projects: Project[] = [
  ...personalProjects,
  wallx,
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
    category: "Freelance work",
    role: "Freelance Full-Stack Developer",
    location: "Bhopal, remote",
    dates: "Sep 2026 – Nov 2026",
    overview: "At **WallX**, I took a paint sales and painter rewards platform from dashboard development through deployment. I improved frontend performance by **30%** and cut deployment time by **40%**.",
    project: wallx,
    stack: wallx.stack,
    highlights: [
      "Built Admin and Dealer dashboards for a paint sales and rewards platform serving 500+ painters, improving frontend performance by 30%.",
      "Integrated all 12 assigned REST APIs across the Admin, Dealer and Painter modules and resolved issues in how the frontend communicated with the backend.",
      "Automated releases with Docker, GitHub Actions and Nginx, cutting deployment time by 40%.",
      "Managed delivery from development through launch, resolved client issues and delivered on time with 100% client satisfaction.",
    ],
  },
  {
    company: "Wyreflow Technology",
    category: "Internships",
    role: "Frontend Engineering Intern",
    location: "Bhopal, remote",
    dates: "Jun 2026 – Sep 2026",
    overview: "At **Wyreflow Technology**, I led frontend development for a recruitment platform. I helped teammates build reusable React components and connected the student and HR dashboards to the backend.",
    project: incruit,
    stack: incruit.stack,
    highlights: [
      "Developed responsive student and HR dashboards for Incruit Consulting using React, TypeScript, JavaScript and Tailwind CSS.",
      "Connected both dashboards to REST APIs backed by Node.js, Express.js and MongoDB so they could exchange data with the recruitment platform.",
      "Led the frontend work and guided teammates in breaking the interface into smaller, reusable components that were easier to read and maintain.",
    ],
  },
  {
    company: "Volga Infosys",
    category: "Internships",
    role: "Full-Stack Development Intern",
    location: "Punjab, remote",
    dates: "Jun 2025 – Dec 2025",
    overview: "At **Volga Infosys**, I built a MERN dashboard that let three teams update live website content. A modular frontend built with Next.js and Tailwind CSS improved page-load performance by **45%**.",
    stack: ["MERN", "Next.js", "Tailwind CSS", "REST APIs"],
    highlights: [
      "Built a MERN dashboard for HR, Admin and Marketing teams to manage website content and daily operations.",
      "Developed a modular frontend with Next.js and Tailwind CSS, improving page-load performance by 45%.",
      "Connected the dashboard to backend APIs and deployed the application so staff could update the live website directly.",
    ],
  },
]

export const profile = {
  name: "Sagar Chaurasia",
  title: "Full Stack Developer",
  origin: "Bihar",
  base: "Bengaluru, India",
  bio: "I have over a year of experience building MERN and Next.js applications. My work ranges from recruitment dashboards to AI-powered learning tools.",
  topicFlow: "I use the **YouTube Transcript SDK** to retrieve the transcript and the **Gemini API** to identify concepts and their relationships. I represent each concept as a JSON node and each connection as an edge. **React Flow** renders that data as an interactive roadmap from beginner to advanced topics.",
  status: "Open to work",
  targets: "I’m looking for a junior full-stack engineering role where I can build AI-powered applications with React, Node.js and the rest of the MERN stack.",
  email,
  phone: "+91 7988595603",
  links: {
    portfolio: "https://sagar-sde.dev-saga.in/",
    github,
    linkedin: "https://www.linkedin.com/in/sagarchaurasia74/",
    leetcode: "https://leetcode.com/u/chaurasiasagar/",
    resume: "https://drive.google.com/file/d/1N7b2ZQK5oZv5JGaNPqFq-Ml_dxNRdIsJ/view?usp=sharing",
    blog: "https://dops.dev-saga.in/",
  },
  writing: ["Chrome extension development", "Dockerizing MERN apps", "Gemini in Next.js", "React performance", "Jenkins CI/CD", "YouTube distraction blocker"],
  education: [
    "B.Tech in Computer Science, Jain (Deemed-to-be University), Bengaluru (Sep 2023 – Jun 2026). CGPA 8.83.",
    "Diploma in Computer Science and Engineering, Gulzar Group of Institutes (Jul 2020 – Sep 2023).",
  ],
  skills: {
    Frontend: ["React.js", "Next.js", "TypeScript", "JavaScript", "HTML", "CSS", "Tailwind CSS", "Redux", "React Flow"],
    Backend: ["Node.js", "Express.js", "REST APIs", "MongoDB", "SQL", "PostgreSQL", "Prisma"],
    Deployment: ["Docker", "GitHub Actions", "CI/CD", "Nginx", "Vercel", "Linux"],
    Tools: ["Git", "GitHub", "Gemini API", "YouTube Transcript SDK"],
    Fundamentals: ["Data structures", "Algorithms"],
  },
  projects,
  experience,
}
