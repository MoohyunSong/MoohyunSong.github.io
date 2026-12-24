import { Fragment, useEffect, useId, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { PUB_COUNTS, PUB_SECTIONS, type Publication } from "@/data/publications"
import { ME } from "@/data/site"
import { withSupDaggers } from "@/lib/daggers"
import { cn } from "@/lib/utils"

function AuthorList({ authors }: { authors: string[] }) {
  return (
    <div className="text-[13.5px] text-subtle">
      {authors.map((name, i) => {
        const isMe = name.replace(/[*†]/g, "") === ME
        return (
          <Fragment key={name}>
            <span className={isMe ? "font-bold text-foreground" : undefined}>
              {withSupDaggers(name)}
            </span>
            {i < authors.length - 1 ? ", " : ""}
          </Fragment>
        )
      })}
    </div>
  )
}

const buttonClass =
  "cursor-pointer rounded-md border px-2.5 py-[3px] text-[11px] font-semibold tracking-[0.04em] transition-colors"
const linkButtonClass = cn(buttonClass, "border-primary-border text-primary hover:bg-accent")
const quietButtonClass = cn(
  buttonClass,
  "border-border text-subtle hover:border-primary-border hover:text-primary"
)

function LinkButton({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkButtonClass}>
      {label} ↗
    </a>
  )
}

function CopyBibtexButton({ bibtex }: { bibtex: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")

  useEffect(() => {
    if (status === "idle") return
    const timer = setTimeout(() => setStatus("idle"), 1800)
    return () => clearTimeout(timer)
  }, [status])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(bibtex)
      setStatus("copied")
    } catch {
      setStatus("failed")
    }
  }

  return (
    <button type="button" onClick={copy} aria-label="Copy BibTeX" className={quietButtonClass}>
      <span aria-live="polite">
        {{ idle: "BIBTEX", copied: "COPIED ✓", failed: "COPY FAILED" }[status]}
      </span>
    </button>
  )
}

export function PublicationItem({ pub }: { pub: Publication }) {
  const [open, setOpen] = useState(false)
  const abstractId = useId()

  return (
    <div className="flex flex-col gap-[5px] py-4">
      <div className="text-[16.5px] leading-[1.4] font-bold [text-wrap:pretty]">
        {pub.title}
      </div>
      <AuthorList authors={pub.authors} />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="text-[13.5px] font-semibold text-body">{pub.venue}</span>
        {pub.note && (
          <span className="text-[11.5px] italic text-muted-foreground">{pub.note}</span>
        )}
        {pub.ranks && (
          <span className="flex flex-wrap gap-2">
            {pub.ranks.map((rank) => (
              <Badge
                key={rank}
                className="rounded bg-secondary px-2 py-0.5 text-[11px] font-semibold text-foreground"
              >
                {rank}
              </Badge>
            ))}
          </span>
        )}
        {pub.categories?.map((category) => (
          <Badge
            key={category}
            className="rounded bg-secondary px-2 py-0.5 text-[11px] font-medium text-subtle"
          >
            {category}
          </Badge>
        ))}
        {pub.award && (
          <Badge className="rounded bg-award-bg px-2 py-0.5 text-[11px] font-medium text-award">
            ★ {pub.award}
          </Badge>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {pub.link && <LinkButton href={pub.link} label="PAPER" />}
          {pub.arxivLink && <LinkButton href={pub.arxivLink} label="ARXIV" />}
          {pub.abstract && (
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls={abstractId}
              className={quietButtonClass}
            >
              ABSTRACT {open ? "−" : "+"}
            </button>
          )}
          <CopyBibtexButton bibtex={pub.bibtex} />
        </div>
      </div>
      {pub.abstract && (
        <p
          id={abstractId}
          hidden={!open}
          className="mt-2 border-l-2 border-primary-border pl-4 text-[13.5px] leading-[1.6] text-body"
        >
          {pub.abstract}
        </p>
      )}
    </div>
  )
}

export function Publications() {
  return (
    <section id="publications" className="scroll-mt-[84px] border-b border-border py-14 print:hidden">
      <h2 className="mb-2 text-[26px] font-bold tracking-[-0.015em]">Publications</h2>
      <p className="mb-1 text-[13.5px] text-subtle">
        <strong className="font-semibold text-foreground">
          {PUB_COUNTS.total} publication{PUB_COUNTS.total === 1 ? "" : "s"}
        </strong>
        {PUB_COUNTS.summary && <> ({PUB_COUNTS.summary})</>}
      </p>
      <p className="mb-9 text-xs font-medium text-muted-foreground">
        {withSupDaggers("* equal contribution, † corresponding author")}
      </p>

      {PUB_SECTIONS.map((section) => (
        <div key={section.heading} className="mb-10 last:mb-0">
          <h3 className="mb-2 text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            {section.heading}
          </h3>
          <div className="flex flex-col gap-3">
            {section.years.map((yg) => (
              <div
                key={yg.year}
                className="grid grid-cols-1 gap-x-6 border-t border-border pt-2.5 pb-1.5 sm:grid-cols-[96px_1fr]"
              >
                <div className="pt-4 text-[17px] leading-[1.4] font-bold text-subtle">
                  {yg.year}
                </div>
                <div className="flex flex-col">
                  {yg.items.map((pub) => (
                    <PublicationItem key={pub.key} pub={pub} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}
