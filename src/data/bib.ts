// BibTeX parsing and derivation for the publications data.
//
// Pure TypeScript on purpose: no Vite or React imports, so `scripts/check-pubs.ts`
// can run this file directly under Node.
//
// The parser supports the subset of BibTeX this site uses:
// `@type{key, field={value}, ...}` with nested braces, multi-line values, and
// bare (unbraced) values. It does NOT handle @string/@preamble/@comment,
// "quoted" values, `#` concatenation, or LaTeX escapes.

export interface BibEntry {
  /** Entry type, lowercased, e.g. "inproceedings" | "article". */
  type: string
  /** Citation key, e.g. "song2025callisto". */
  key: string
  /** Field name (lowercased) -> value (outer braces stripped, whitespace collapsed). */
  fields: Record<string, string>
}

export type Scope = "international" | "domestic" | "preprint" | "magazine"
export type Kind = "conference" | "journal" | "preprint" | "magazine"

export interface Publication {
  key: string
  year: string
  title: string
  /** "First Last" names; a trailing `*` marks equal contribution, `†` the corresponding author. */
  authors: string[]
  venue: string
  note?: string
  award?: string
  /** From the custom `category` bib field, comma-separated: "Full Paper", "Short Paper", "Oral", "Poster", ... */
  categories?: string[]
  /** Rank from the custom `selected` bib field; entries with one are duplicated into a "Selected" section (lower = first). */
  selected?: number
  /** Publisher link for the PAPER button: html > url > doi. */
  link?: string
  /** arXiv abs link for the ARXIV button, present whenever the entry has `arxiv`. */
  arxivLink?: string
  scope: Scope
  kind: Kind
  abstract?: string
  /** Citation-ready BibTeX for the copy button: no site-only fields, no author markers. */
  bibtex: string
}

export interface PubCounts {
  internationalJournal: number
  internationalConference: number
  domesticJournal: number
  domesticConference: number
  /** Preprints; NOT included in `total` or `summary`. */
  preprints: number
  /** Magazine articles; NOT included in `total` or `summary`. */
  magazines: number
  total: number
  /** e.g. "5 international conferences, 1 domestic journal, 5 domestic conferences" */
  summary: string
}

export interface YearGroup {
  year: string
  items: Publication[]
}

export interface PubSection {
  heading: string
  years: YearGroup[]
}

export interface CvPubItem {
  date: string
  title: string
  sub: string
  note?: string
  /** Substring of `sub` to visually emphasize (the site owner's abbreviated name). */
  highlight?: string
}

export interface CvPubSection {
  heading: string
  items: CvPubItem[]
}

export function parseBibtex(src: string): BibEntry[] {
  const entries: BibEntry[] = []
  let i = 0
  for (;;) {
    const at = src.indexOf("@", i)
    if (at === -1) break
    const head = /^@\s*([A-Za-z]+)\s*\{/.exec(src.slice(at))
    if (!head) {
      i = at + 1
      continue
    }
    const type = head[1].toLowerCase()
    let j = at + head[0].length
    const comma = src.indexOf(",", j)
    if (comma === -1) break
    const key = src.slice(j, comma).trim()
    j = comma + 1

    const fields: Record<string, string> = {}
    while (j < src.length) {
      while (j < src.length && /[\s,]/.test(src[j])) j++
      if (j >= src.length) break
      if (src[j] === "}") {
        j++
        break
      }
      const nameMatch = /^[A-Za-z_][\w-]*/.exec(src.slice(j))
      if (!nameMatch) {
        j++
        continue
      }
      const name = nameMatch[0].toLowerCase()
      j += nameMatch[0].length
      while (j < src.length && /\s/.test(src[j])) j++
      if (src[j] !== "=") continue
      j++
      while (j < src.length && /\s/.test(src[j])) j++
      let value: string
      if (src[j] === "{") {
        let depth = 1
        j++
        const start = j
        while (j < src.length && depth > 0) {
          if (src[j] === "{") depth++
          else if (src[j] === "}") depth--
          j++
        }
        value = src.slice(start, j - 1)
      } else {
        let k = j
        while (k < src.length && src[k] !== "," && src[k] !== "}") k++
        value = src.slice(j, k)
        j = k
      }
      fields[name] = value.trim().replace(/\s+/g, " ")
    }
    entries.push({ type, key, fields })
    i = j
  }
  return entries
}

/** Markers carried on the bib LAST name: `*` equal contribution, `†` corresponding author. */
const AUTHOR_MARKERS = /[*†]/g
const cleanBraces = (s: string) => s.replace(/[{}]/g, "")
const displayPages = (pages: string) => pages.replace(/--/g, "–")

function splitMarkers(name: string): { clean: string; markers: string } {
  const markers = (name.match(AUTHOR_MARKERS) ?? []).join("")
  return { clean: name.replace(AUTHOR_MARKERS, "").trim(), markers }
}

/** "Song, Moohyun" -> "Moohyun Song"; "Kang*, Seokhyeon" -> "Seokhyeon Kang*"; "Lee†, Kyungyong" -> "Kyungyong Lee†". */
function displayAuthor(name: string): string {
  const { clean, markers } = splitMarkers(name)
  const comma = clean.indexOf(",")
  const display =
    comma === -1
      ? clean
      : `${clean.slice(comma + 1).trim()} ${clean.slice(0, comma).trim()}`
  return display + markers
}

/** "Son, Jae Gi" -> "J. G. Son". CV citations drop the `*`/`†` author markers
 * entirely ("Kang*, Seokhyeon" -> "S. Kang", "Lee†, Kyungyong" -> "K. Lee"). */
function initialsAuthor(name: string): string {
  const { clean } = splitMarkers(name)
  const comma = clean.indexOf(",")
  if (comma === -1) return clean
  const last = clean.slice(0, comma).trim()
  const initials = clean
    .slice(comma + 1)
    .trim()
    .split(/\s+/)
    .map((token) => `${token[0].toUpperCase()}.`)
    .join(" ")
  return `${initials} ${last}`
}

/** "Moohyun Song" -> "M. Song", for highlighting the owner in CV citations. */
function abbreviateOwner(displayName: string): string {
  const tokens = displayName.trim().split(/\s+/)
  if (tokens.length < 2) return displayName
  const initials = tokens
    .slice(0, -1)
    .map((token) => `${token[0].toUpperCase()}.`)
    .join(" ")
  return `${initials} ${tokens[tokens.length - 1]}`
}

/** Oxford-comma author list: "A", "A and B", "A, B, and C". */
function joinAuthors(authors: string[]): string {
  if (authors.length <= 1) return authors[0] ?? ""
  if (authors.length === 2) return `${authors[0]} and ${authors[1]}`
  return `${authors.slice(0, -1).join(", ")}, and ${authors[authors.length - 1]}`
}

function splitAuthors(field: string): string[] {
  return field.split(/\s+and\s+/).map((name) => name.trim())
}

/** Display venue for the Publications section: the conference name itself. */
function displayVenue(entry: BibEntry, kind: Kind): string {
  const f = entry.fields
  if (kind === "preprint")
    return f.arxiv ? `arXiv preprint arXiv:${f.arxiv}` : cleanBraces(f.howpublished ?? "Preprint")
  if (kind === "journal" || kind === "magazine") return cleanBraces(f.journal ?? "")
  let base = cleanBraces(f.booktitle ?? "").replace(/^proceedings of (the )?/i, "")
  // Append the series abbreviation unless the booktitle already ends with one,
  // e.g. "... Cloud Computing (CLOUD)" must not become "... (CLOUD) (IEEE CLOUD 2026)".
  if (f.series && !/\([^)]*\)\s*$/.test(base)) base += ` (${f.series})`
  return base
}

/** Compact venue for the CV citation line, following the old cv-publications.rb rules.
 * Notes like "To appear" show on the site only, not in the CV citation. */
function cvVenue(entry: BibEntry, kind: Kind): string {
  const f = entry.fields
  let venue: string
  if (kind === "preprint") {
    return f.arxiv ? `arXiv preprint arXiv:${f.arxiv}` : cleanBraces(f.howpublished ?? "Preprint")
  }
  if (kind === "journal" || kind === "magazine") {
    venue = cleanBraces(f.journal ?? "")
    if (f.volume) venue += `, vol. ${f.volume}`
    if (f.number) venue += `, no. ${f.number}`
  } else {
    const book = cleanBraces(f.booktitle ?? "")
    const abbr = /\(([^)]+)\)\s*$/.exec(book)
    if (f.series) venue = f.series
    else if (abbr) venue = `${abbr[1]} '${(f.year ?? "").slice(-2)}`
    else venue = book
  }
  if (f.pages) venue += `, pp. ${displayPages(f.pages)}`
  return venue
}

/** Standard BibTeX fields kept in the copyable citation, in output order. */
const CITATION_FIELDS = [
  "title",
  "author",
  "booktitle",
  "series",
  "journal",
  "volume",
  "number",
  "pages",
  "articleno",
  "numpages",
  "year",
  "publisher",
  "isbn",
  "doi",
]

/** Citation-ready BibTeX: drops the site-only fields and the `*`/`†` author markers. */
function citationBibtex(entry: BibEntry, kind: Kind): string {
  const f = entry.fields
  const lines = CITATION_FIELDS.filter((name) => f[name]).map((name) => [
    name,
    name === "author" ? f.author.replace(AUTHOR_MARKERS, "") : f[name],
  ])
  if (kind === "preprint" && f.arxiv) {
    lines.push(["eprint", f.arxiv], ["archivePrefix", "arXiv"])
    lines.push(["url", `https://arxiv.org/abs/${f.arxiv}`])
  } else if (!f.doi && (f.html ?? f.url)) {
    lines.push(["url", f.html ?? f.url])
  }
  const body = lines.map(([name, value]) => `  ${name}={${value}}`).join(",\n")
  return `@${entry.type}{${entry.key},\n${body}\n}`
}

export function toPublications(entries: BibEntry[]): Publication[] {
  const pubs: Publication[] = []
  for (const entry of entries) {
    const f = entry.fields
    const keywords = (f.keywords ?? "").toLowerCase()
    let kind: Kind | undefined
    let scope: Scope | undefined
    if (keywords.includes("preprint")) {
      kind = "preprint"
      scope = "preprint"
    } else if (keywords.includes("magazine")) {
      kind = "magazine"
      scope = "magazine"
    } else {
      kind =
        entry.type === "article"
          ? "journal"
          : entry.type === "inproceedings" || entry.type === "conference"
            ? "conference"
            : undefined
      scope = keywords.includes("international")
        ? "international"
        : keywords.includes("domestic")
          ? "domestic"
          : undefined
    }
    const year = /\d{4}/.exec(f.year ?? "")?.[0]
    if (!kind || !scope || !year) continue

    pubs.push({
      key: entry.key,
      year,
      title: cleanBraces(f.title ?? ""),
      authors: splitAuthors(f.author ?? "").map(displayAuthor),
      venue: displayVenue(entry, kind),
      note: f.note || undefined,
      award: f.award || undefined,
      categories: f.category
        ? f.category.split(",").map((c) => c.trim()).filter(Boolean)
        : undefined,
      selected: f.selected ? Number(f.selected) : undefined,
      link: f.html ?? f.url ?? (f.doi ? `https://doi.org/${f.doi}` : undefined),
      arxivLink: f.arxiv ? `https://arxiv.org/abs/${f.arxiv}` : undefined,
      scope,
      kind,
      abstract: f.abstract || undefined,
      bibtex: citationBibtex(entry, kind),
    })
  }
  return pubs.sort((a, b) => Number(b.year) - Number(a.year))
}

export function countPublications(pubs: Publication[]): PubCounts {
  const count = (scope: Scope, kind: Kind) =>
    pubs.filter((p) => p.scope === scope && p.kind === kind).length
  const buckets: Array<[number, string]> = [
    [count("international", "journal"), "international journal"],
    [count("international", "conference"), "international conference"],
    [count("domestic", "journal"), "domestic journal"],
    [count("domestic", "conference"), "domestic conference"],
  ]
  return {
    internationalJournal: buckets[0][0],
    internationalConference: buckets[1][0],
    domesticJournal: buckets[2][0],
    domesticConference: buckets[3][0],
    preprints: count("preprint", "preprint"),
    magazines: count("magazine", "magazine"),
    // Preprints and magazine articles are visible on the page but not counted.
    total: buckets.reduce((sum, [n]) => sum + n, 0),
    summary: buckets
      .filter(([n]) => n > 0)
      .map(([n, label]) => `${n} ${label}${n === 1 ? "" : "s"}`)
      .join(", "),
  }
}

function groupByYear(pubs: Publication[]): YearGroup[] {
  const years = [...new Set(pubs.map((p) => p.year))]
  return years.map((year) => ({ year, items: pubs.filter((p) => p.year === year) }))
}

export function groupSections(pubs: Publication[]): PubSection[] {
  const order: Array<[string, Scope, Kind]> = [
    ["Preprint", "preprint", "preprint"],
    ["International Journal", "international", "journal"],
    ["International Conference", "international", "conference"],
    ["Domestic Journal", "domestic", "journal"],
    ["Domestic Conference", "domestic", "conference"],
    ["Magazine Article", "magazine", "magazine"],
  ]
  return order
    .map(([heading, scope, kind]) => ({
      heading,
      years: groupByYear(pubs.filter((p) => p.scope === scope && p.kind === kind)),
    }))
    .filter((section) => section.years.length > 0)
}

/**
 * Curated list for the standalone "Selected Publications" section, in pure
 * `selected` rank order (no year grouping); entries keep their regular section.
 */
export function selectedPublications(pubs: Publication[]): Publication[] {
  return pubs
    .filter((p) => p.selected !== undefined)
    .sort((a, b) => a.selected! - b.selected!)
}

/**
 * The auto-generated "Publications" section of the CV, one item per published
 * paper plus magazine articles, which are labeled as such (preprints stay out).
 * `owner` is the site owner's display name ("Moohyun Song"); when given, its
 * abbreviated form is attached as `highlight` for emphasis in the author list.
 */
export function toCvSection(
  entries: BibEntry[],
  pubs: Publication[],
  owner?: string,
): CvPubSection {
  const byKey = new Map(entries.map((entry) => [entry.key, entry]))
  const highlight = owner ? abbreviateOwner(owner) : undefined
  return {
    heading: "Publications",
    items: pubs.filter((pub) => pub.scope !== "preprint").map((pub) => {
      const entry = byKey.get(pub.key)!
      const labels = [
        ...(pub.categories ?? []),
        ...(pub.kind === "magazine" ? ["Magazine Article"] : []),
      ]
      const suffix = labels.length ? ` (${labels.join(", ")})` : ""
      return {
        date: pub.year,
        title: pub.title,
        sub: `${joinAuthors(splitAuthors(entry.fields.author ?? "").map(initialsAuthor))} · ${cvVenue(entry, pub.kind)}${suffix}`,
        highlight,
      }
    }),
  }
}
