import { ArrowUpRight, Github } from "lucide-react"
import type { Project, Experience } from "../data/profile"

function Stack({ items }: { items: string[] }) {
  return <div className="flex flex-wrap gap-1.5">{items.map(item => <span key={item}>{item}</span>)}</div>
}

function Links({ item }: { item: Project }) {
  return <div className="flex flex-wrap gap-5">
    <a href={item.url} target="_blank" rel="noreferrer">View project <ArrowUpRight size={15} /></a>
    {item.source && <a href={item.source} target="_blank" rel="noreferrer"><Github size={15} /> Source code</a>}
  </div>
}

export function ProjectCard({ item }: { item: Project }) {
  return <article className="card">
    <h3>{item.name}</h3>
    <p>{item.summary}</p>
    <Stack items={item.stack} />
    <Links item={item} />
  </article>
}

export function ExperienceCard({ job }: { job: Experience }) {
  return <article className="card">
    <header>
      <h3>{job.company}</h3>
      <p>{job.role}</p>
      <small>{job.dates} · {job.location}</small>
    </header>
    <ul>{job.highlights.map(line => <li key={line}>{line}</li>)}</ul>
    <Stack items={job.stack} />
    {job.project && <Links item={job.project} />}
  </article>
}
