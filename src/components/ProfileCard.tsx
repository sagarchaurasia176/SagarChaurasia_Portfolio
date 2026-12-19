import { CodeXml, FileText, Mail, MapPin, Phone } from "lucide-react"
import { profile as p } from "../data/profile"

export function Avatar() {
  return <span className="avatar"><img src="/sagar.png" alt="" /></span>
}

export default function ProfileCard({ resume }: { resume: () => void }) {
  return <section className="profile-card" aria-label="Profile">
    <header className="flex items-center">
      <Avatar />
      <div>
        <h2>{p.name} <CodeXml size={18} aria-hidden /></h2>
        <strong>{p.title}</strong>
        <div className="details"><span><i /> {p.status}</span><span><MapPin size={14} />{p.base}</span></div>
      </div>
    </header>
    <p>{p.bio}</p>
    <div className="contacts">
      <a href={"mailto:" + p.email}><Mail />{p.email}</a>
      <a href={"tel:" + p.phone.replaceAll(" ", "")}><Phone />{p.phone}</a>
      <button className="resume-action" onClick={resume}><FileText />View resume</button>
    </div>
  </section>
}
