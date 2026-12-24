// Last step of `npm run build`: writes the rendered page into dist/index.html, so
// crawlers and link previews see the content without running JavaScript.
import { readFileSync, rmSync, writeFileSync } from "node:fs"

const root = new URL("../", import.meta.url)
const page = new URL("dist/index.html", root)
const { renderApp, structuredData } = await import(new URL("dist-ssr/entry-server.js", root))

function replaceOnce(html, marker, replacement) {
  if (html.split(marker).length !== 2) throw new Error(`expected exactly one ${marker}`)
  return html.replace(marker, () => replacement)
}

let html = readFileSync(page, "utf8")
html = replaceOnce(html, '<div id="root"></div>', `<div id="root">${renderApp()}</div>`)
html = replaceOnce(
  html,
  "</head>",
  `<script type="application/ld+json">${structuredData()}</script>\n  </head>`,
)
writeFileSync(page, html)
rmSync(new URL("dist-ssr", root), { recursive: true })
console.log(`prerendered dist/index.html (${(html.length / 1024).toFixed(0)} kB)`)
