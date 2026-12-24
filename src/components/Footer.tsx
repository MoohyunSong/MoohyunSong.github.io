import { useSyncExternalStore } from "react"

const BUILD_YEAR = Number(import.meta.env.VITE_BUILD_YEAR)
const noSubscription = () => () => {}

export function Footer() {
  // The prerendered HTML carries the build year; the client then shows the current one.
  const year = useSyncExternalStore(
    noSubscription,
    () => new Date().getFullYear(),
    () => BUILD_YEAR
  )
  return (
    <footer className="print:hidden border-t border-border">
      <div className="mx-auto flex max-w-[920px] flex-wrap justify-between gap-4 px-8 pt-6 pb-9 text-[11.5px] font-medium text-muted-foreground">
        <span>© {year} Moohyun Song</span>
        <span>
          Distributed Data Processing Systems Lab, Hanyang University, Seoul, Republic of
          Korea
        </span>
      </div>
    </footer>
  )
}
