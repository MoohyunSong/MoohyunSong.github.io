import { useRef, useState } from "react"
import { X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PROJECTS, type Project } from "@/data/site"

function FigurePlaceholder() {
  return (
    <div className="flex h-[200px] w-full items-center justify-center rounded-[10px] border-[1.5px] border-dashed border-black/25 bg-[#eef3f8] text-[13px] text-[#67717b] dark:border-white/20 dark:bg-secondary dark:text-muted-foreground">
      Figure
    </div>
  )
}

/** Figure thumbnail; click opens the full-size image in a dialog. */
function Figure({ src, alt, width, height }: NonNullable<Project["image"]>) {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label={`Enlarge figure: ${alt}`}
        className="flex w-full cursor-zoom-in items-center justify-center self-start rounded-[10px] border border-border bg-white p-2.5 transition-colors hover:border-primary-border"
      >
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          className="h-auto w-full"
        />
      </button>
      <dialog
        ref={dialog}
        aria-label={alt}
        onClick={() => dialog.current?.close()}
        className="m-auto max-h-[94vh] max-w-[96vw] cursor-zoom-out overflow-auto rounded-xl bg-white p-4 backdrop:bg-black/70"
      >
        <button
          type="button"
          aria-label="Close"
          className="fixed top-4 right-4 flex size-9 cursor-pointer items-center justify-center rounded-full bg-white text-[#16181d] shadow-md"
        >
          <X size={18} />
        </button>
        {/* Wider than a phone screen on purpose: the dialog scrolls so labels stay readable. */}
        <img
          src={src}
          alt=""
          width={width}
          height={height}
          loading="lazy"
          className="h-auto w-[820px] max-w-none sm:w-[min(1100px,88vw)]"
        />
      </dialog>
    </>
  )
}

function ProjectItem({ project }: { project: Project }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-[340px_1fr] sm:gap-8">
      {project.image ? <Figure {...project.image} /> : <FigurePlaceholder />}
      <div className="flex flex-col gap-2">
        <div className="text-[17px] font-bold tracking-[-0.01em]">{project.title}</div>
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
          <span className="text-[13px] font-semibold text-body">{project.venue}</span>
          {project.award && (
            <Badge className="rounded bg-award-bg px-2 py-0.5 text-[11px] font-medium text-award">
              ★ {project.award}
            </Badge>
          )}
        </div>
        <div className="text-sm text-subtle [text-wrap:pretty]">{project.desc}</div>
        <div className="mt-0.5 flex flex-wrap gap-2.5">
          {project.links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              {...(link.href !== "#" && { target: "_blank", rel: "noopener noreferrer" })}
              className="rounded-md border border-primary-border px-2.5 py-[3px] text-[11px] font-semibold tracking-[0.04em] text-primary transition-colors hover:bg-accent"
            >
              {link.label} ↗
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

export function Projects() {
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? PROJECTS : PROJECTS.slice(0, 4)

  return (
    <section id="projects" className="scroll-mt-[84px] border-b border-border py-14 print:hidden">
      <h2 className="mb-10 text-[26px] font-bold tracking-[-0.015em]">Projects</h2>
      <div className="flex flex-col gap-10">
        {visible.map((project) => (
          <ProjectItem key={project.title} project={project} />
        ))}
      </div>
      {PROJECTS.length > 4 && (
        <div className="mt-10 flex justify-center">
          {showAll ? (
            <Button
              variant="outline"
              onClick={() => setShowAll(false)}
              className="h-auto rounded-full border-border bg-transparent px-[22px] py-[9px] text-[13.5px] font-semibold text-muted-foreground hover:border-primary-border hover:bg-transparent hover:text-primary"
            >
              Show less ↑
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => setShowAll(true)}
              className="h-auto rounded-full border-primary-border bg-transparent px-[22px] py-[9px] text-[13.5px] font-semibold text-primary hover:bg-accent hover:text-primary"
            >
              Learn more ↓
            </Button>
          )}
        </div>
      )}
    </section>
  )
}
