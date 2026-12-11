import { profile as p } from "../src/data/profile.ts"

function escape(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;")
}

export function metadata(about = false) {
  const title = escape(p.name + " — " + p.title + (about ? " | About" : " | Portfolio Chat"))
  const description = escape(p.bio)
  const url = escape(p.links.portfolio + (about ? "about" : ""))
  return `<title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${escape(p.links.portfolio)}developer.png">`
}

export function aboutPage() {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${metadata(true)}
<style>
  body{font:1rem/1.65 system-ui;margin:3rem auto;padding:0 1.3rem;max-width:46rem;color:#20243c}
  a{color:#374ac2;text-underline-offset:.2em} h1,h2,h3{line-height:1.2;margin-bottom:.5rem}
  h2{border-top:1px solid #aab2cc66;margin-top:2rem;padding-top:1.4rem}
  article{margin:1.6rem 0} p{margin:.5rem 0} nav{display:flex;flex-wrap:wrap;gap:1rem}
  @media(prefers-color-scheme:dark){body{background:#101222;color:#edf0ff}a{color:#abbfff}}
</style></head><body>
<a href="/">← Portfolio chat</a>
<main><h1>${escape(p.name)}</h1>
<p>${escape(p.title)} · ${escape(p.status)}</p>
<nav><a href="mailto:${escape(p.email)}">Email</a>${Object.entries(p.links).map(([name, url]) =>
    `<a href="${escape(url)}">${({ linkedin: "LinkedIn", github: "GitHub", leetcode: "LeetCode" } as Record<string,string>)[name] ?? name[0].toUpperCase() + name.slice(1)}</a>`).join("")}</nav>
<h2>About</h2><p>I’m from ${escape(p.origin)} and based in ${escape(p.base)}. ${escape(p.bio)} ${escape(p.targets)}</p>
<h2>Experience</h2>${p.experience.map(job => `<article><h3>${escape(job.company)}</h3>
<p>${escape(job.role)} · ${escape(job.dates)} · ${escape(job.location)}</p>
<ul>${job.highlights.map(line => `<li>${escape(line)}</li>`).join("")}</ul></article>`).join("")}
<h2>Projects</h2>${p.projects.map(item => `<article><h3><a href="${escape(item.url)}">${escape(item.name)}</a></h3>
<p>${escape(item.summary)}</p><small>${escape(item.stack.join(" · "))}</small>
${item.source ? `<a href="${escape(item.source)}">Source code</a>` : ""}</article>`).join("")}
<h2>Education</h2>${p.education.map(line => `<p>${escape(line)}</p>`).join("")}
<h2>Skills</h2>${Object.entries(p.skills).map(([label,list]) => `<p><strong>${escape(label)}</strong> — ${escape(list.join(", "))}</p>`).join("")}
</main></body></html>`
}
