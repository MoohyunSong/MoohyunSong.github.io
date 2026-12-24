import { useEffect, useState, useSyncExternalStore } from "react"
import { Moon, Sun } from "lucide-react"

import { cn } from "@/lib/utils"
import { ME, NAV_ITEMS } from "@/data/site"

/** The `dark` class on <html> is the single source of truth (set early in index.html). */
function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  })
  return () => observer.disconnect()
}

function ThemeToggle() {
  const dark = useSyncExternalStore(
    subscribeToTheme,
    () => document.documentElement.classList.contains("dark"),
    () => false
  )

  const toggle = () => {
    document.documentElement.classList.toggle("dark", !dark)
    localStorage.setItem("theme", dark ? "light" : "dark")
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-body transition-colors hover:bg-secondary hover:text-primary"
    >
      {dark ? <Sun size={15} strokeWidth={1.8} /> : <Moon size={15} strokeWidth={1.8} />}
    </button>
  )
}

/** Nav target of the section currently in view, for highlighting its nav link. */
function useActiveSection() {
  const [active, setActive] = useState("")
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const id = entry.target.id
          setActive(id === "selected-publications" ? "publications" : id)
        }
      },
      // A thin band near the top of the viewport: one section matches at a time.
      { rootMargin: "-25% 0px -74% 0px" }
    )
    document.querySelectorAll("main > section[id]").forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
  return active
}

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const active = useActiveSection()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 320)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header className="print:hidden sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur-[10px]">
      <div className="mx-auto flex h-16 max-w-[920px] items-center justify-between gap-4 px-5 sm:gap-6 sm:px-8">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0 })}
          tabIndex={scrolled ? 0 : -1}
          className={cn(
            "min-w-0 cursor-pointer text-left text-[15px] leading-[1.15] font-extrabold tracking-[-0.02em] transition-[opacity,transform] duration-250 ease-out sm:text-[17px]",
            scrolled
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-1.5 opacity-0"
          )}
        >
          {ME}
        </button>
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-[26px]">
          <nav className="flex items-center gap-2.5 sm:gap-[26px]">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.target}
                href={`#${item.target}`}
                aria-current={active === item.target ? "location" : undefined}
                className="text-[13px] font-semibold whitespace-nowrap text-body transition-colors hover:text-primary aria-[current]:text-primary sm:text-sm"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
