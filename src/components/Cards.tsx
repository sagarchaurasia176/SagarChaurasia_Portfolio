import { ArrowUpRight, BookOpen, BriefcaseBusiness, CalendarDays, Cloud, FolderKanban, Github, MapPin, Monitor, Server, Wrench } from "lucide-react"
import type { Project, Experience } from "../data/profile"

function Stack({ items }: { items: string[] }) {
  return <div className="flex flex-wrap gap-1.5">{items.map(item => <span key={item}>{item}</span>)}</div>
}

const skillIcons = { Frontend: Monitor, Backend: Server, Deployment: Cloud, Tools: Wrench, Fundamentals: BookOpen }

export function SkillCard({ group, items }: { group: string; items: string[] }) {
  const Icon = skillIcons[group as keyof typeof skillIcons]
  return <article className="card">
    <h3><Icon aria-hidden />{group}</h3>
    <Stack items={items} />
  </article>
}

function Links({ item }: { item: Project }) {
  return <div className="flex flex-wrap gap-5">
    <a href={item.url} target="_blank" rel="noreferrer">View project <ArrowUpRight size={15} /></a>
    {item.source && <a href={item.source} target="_blank" rel="noreferrer"><Github size={15} /> Source code</a>}
  </div>
}

export function ProjectCard({ item }: { item: Project }) {
  return <article className="card">
    <h3><FolderKanban aria-hidden />{item.name}</h3>
    <p>{item.summary}</p>
    {item.highlights && <ul>{item.highlights.map(line => <li key={line}>{line}</li>)}</ul>}
    <Stack items={item.stack} />
    <Links item={item} />
  </article>
}

export function ExperienceCard({ job }: { job: Experience }) {
  return <article className="card">
    <header>
      <h3><BriefcaseBusiness aria-hidden />{job.company}</h3>
      <p>{job.role}</p>
      <div className="job-meta">
        <small><CalendarDays aria-hidden />{job.dates}</small>
        <small><MapPin aria-hidden />{job.location}</small>
      </div>
    </header>
    <ul>{job.highlights.map(line => <li key={line}>{line}</li>)}</ul>
    <Stack items={job.stack} />
    {job.project && <Links item={job.project} />}
  </article>
}
