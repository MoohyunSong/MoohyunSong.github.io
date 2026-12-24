import { Fragment, useState } from "react"

import { CV_SECTIONS, type CvItem, type CvSection } from "@/data/site"
import { cn } from "@/lib/utils"

/** Renders `text` with every occurrence of `highlight` emphasized. */
function HighlightedText({ text, highlight }: { text: string; highlight: string }) {
  const parts = text.split(highlight)
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <strong className="font-bold text-foreground">{highlight}</strong>}
          {part}
        </Fragment>
      ))}
    </>
  )
}

function CvEntry({ item }: { item: CvItem }) {
  return (
    <div className="flex break-inside-avoid flex-col gap-0.5">
      <div className="flex flex-col-reverse sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 print:flex-row print:justify-between print:gap-4">
        <span className="text-[15px] font-bold">
          {item.href ? (
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-primary"
            >
              {item.title}
              <span className="print:hidden">{"\u00a0"}↗</span>
            </a>
          ) : (
            item.title
          )}
        </span>
        <span className="text-[11.5px] font-medium whitespace-nowrap text-muted-foreground">
          {item.date}
        </span>
      </div>
      <div className="text-[13.5px] text-subtle">
        {item.highlight ? (
          <HighlightedText text={item.sub} highlight={item.highlight} />
        ) : (
          item.sub
        )}
      </div>
      {item.note && (
        <div className="mt-[3px] text-sm text-body [text-wrap:pretty]">{item.note}</div>
      )}
    </div>
  )
}

function CvSectionBlock({ section }: { section: CvSection }) {
  const [open, setOpen] = useState(!section.collapsed)
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-4 border-t border-border py-7 sm:grid-cols-[200px_1fr] print:grid-cols-[150px_1fr] print:py-4">
      <h3 className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
        {section.heading}
      </h3>
      <div>
        {section.collapsed && (
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            className={cn(
              "cursor-pointer text-[13.5px] font-semibold text-primary hover:underline print:hidden",
              open && "mb-5"
            )}
          >
            {open ? "Hide the list ↑" : `Show the list (${section.items.length}) ↓`}
          </button>
        )}
        <div className={cn("flex-col gap-5 print:flex print:gap-3", open ? "flex" : "hidden")}>
          {section.items.map((item) => (
            <CvEntry key={item.title + item.date} item={item} />
          ))}
        </div>
      </div>
    </div>
  )
}

export function Vitae() {
  return (
    <section id="cv" className="scroll-mt-[84px] pt-14 pb-20 print:p-0">
      <h2 className="mb-10 text-[26px] font-bold tracking-[-0.015em] print:hidden">CV</h2>
      {CV_SECTIONS.map((section) => (
        <CvSectionBlock key={section.heading} section={section} />
      ))}
    </section>
  )
}
