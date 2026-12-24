// Build-time only: scripts/prerender.mjs renders the page to static HTML with this.
import { StrictMode } from "react"
import { renderToString } from "react-dom/server"

import App from "./App"
import { CONTACTS, ME } from "./data/site"

export function renderApp(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>
  )
}

/** schema.org description of the site owner, for search engines. */
export function structuredData(): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    name: ME,
    alternateName: "송무현",
    url: "https://mhsong.cc/",
    jobTitle: "Ph.D. Student",
    affiliation: { "@type": "CollegeOrUniversity", name: "Hanyang University" },
    sameAs: [CONTACTS.orcid, CONTACTS.scholar, CONTACTS.github, CONTACTS.linkedin],
  }).replace(/</g, "\\u003c")
}
