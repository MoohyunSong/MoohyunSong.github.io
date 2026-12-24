# CLAUDE.md

Personal academic website of Moohyun Song. React 19 + Vite + Tailwind CSS v4 + shadcn/ui
single-page app (sections: About / Publications / Projects / CV). Live at
https://mhsong.cc (repo `MoohyunSong.github.io`). Rewritten in Aug 2026 from the previous
Jekyll/al-folio site; design based on ty-kim7.github.io.

## Local development

Node 22+ (CI uses 22).

```bash
npm install        # first time only
npm run dev        # dev server with HMR at http://localhost:5173
npm run build      # tsc, vite build, then prerender the page into dist/index.html
npm run lint       # oxlint
npm run preview    # serve the production build locally
npm run check:pubs # sanity-check the papers.bib parsing pipeline
```

## Adding a publication

Add a BibTeX entry to `src/data/papers.bib`. Nothing else needs editing — the section it
lands in, the counts header, and the CV publication list are all derived at runtime
(`src/data/bib.ts` parses the file via a Vite `?raw` import; the dev server hot-reloads
on save).

- Type: `@inproceedings` for conferences, `@article` for journals, `@misc` +
  `keywords={preprint}` + `arxiv={2606.18600}` for preprints (rendered in a "Preprint"
  section first, linked to arXiv, and NOT counted in the publications total nor listed
  in the CV publication list; move to `@inproceedings`/`@article` on acceptance).
- Citation key convention: `{lastname}{year}{shortname}`, e.g. `song2026mcptool`.
- `keywords={international}` or `keywords={domestic}` is REQUIRED — it decides the
  section (type × scope, e.g. `@inproceedings` + `international` → "International
  Conference") and the counts header. Entries missing it are silently dropped
  (`npm run check:pubs` warns).
- Author markers, appended to the LAST name in the bib: `*` for each equal-contribution
  author (`Song*, Moohyun`), `†` for the corresponding author (`Lee†, Kyungyong`). They
  render as trailing markers on the displayed name (`†` as a slight superscript; legend
  under the Publications header). CV citation lines drop both markers.
- Award badge: add `award={Best Paper Award}` to show a ★ badge on the entry.
- Selected publications: `selected={1}` (rank; lower shows first) puts a copy of the
  entry in the standalone "Selected Publications" section rendered above the
  Publications section, without year grouping; the entry still appears in its regular
  section.
- Paper/presentation type: Oral + Full Paper is the assumed default and gets NO badge.
  Mark only the exceptions with `category={Poster}` or `category={Short Paper}`
  (comma-separate if both apply). Each value renders as a gray badge and the set is
  appended to the CV citation line, e.g. "(Poster)".
- Venue standing: `rank={...}` (comma-separated) renders as badges and is appended to the CV
  citation line. Use only verified values, and leave the field out otherwise:
  - `SCIE Q1`: quartile from JCR, not Scimago. `KCI`: the article page on kci.go.kr says
    "KCI 등재".
  - `Top Conference (KIISE)` / `Major Conference (KIISE)`: 최우수(S) / 우수(A) in the KIISE
    우수학술대회 list (2024 edition used so far). Regular papers only, not posters or
    workshops held with the conference.
  - `Acceptance rate 25%`: full papers accepted / all submissions, from the acceptance letter
    or the proceedings front matter (CCGrid 2026: 62/247, CLOUD 2026: 37/159).
- Link buttons: PAPER resolves `html` > `url` > `doi` (none → no PAPER button); an
  `arxiv` field adds an independent ARXIV button. An accepted paper with both a
  publisher link and an arXiv id shows both buttons side by side. Give the arXiv id
  without a version so the link opens the latest one.
- `abstract={...}` adds an ABSTRACT toggle. The BIBTEX copy button is on every entry; it
  copies standard fields only (`citationBibtex` in `bib.ts`), without author markers.
- `note={To appear}` renders as an italic note next to the venue on the site; notes are
  NOT appended to CV citation lines.
- Venue display: `booktitle` (minus any "Proceedings of the" prefix), plus ` ({series})`
  appended unless the booktitle already ends with a parenthesized abbreviation. CV
  citation uses the compact form (`{series}` / `{ABBR} '{yy}` / full booktitle;
  journals get vol/no/pp).

After adding an entry, run `npm run check:pubs` (parser sanity assertions) and eyeball
the Publications section in `npm run dev`.

## Updating the site

Per event, edit data only: a paper goes in `papers.bib`, and a line goes at the top of
`NEWS` in `site.ts` (the page shows the first `NEWS_LIMIT`). Awards, grants and patents go
in `CV_SECTIONS`, plus a `NEWS` line when worth announcing.

Periodic check (monthly, or when asked to "update the site"):

1. Compare Google Scholar and ORCID (links in `CONTACTS`) with `papers.bib`: missing
   papers, preprints that were accepted, new DOI or publisher links, new arXiv ids.
2. Ask the owner about awards, grants, patents, talks, internships and teaching. LinkedIn
   blocks automated access, so use the PDF export the owner provides.
3. Check that the "Recently, I have been working on" sentence in `About.tsx` still fits.
   Keep it to one short sentence about the owner's own main topic, not co-authored work.
4. Never add work under review or unpublished patents without the owner's approval.
5. `npm run check:pubs`, `npm run build`, look at the page, then push (push = deploy).

## Content locations

- `src/data/papers.bib` — every publication (single source of truth).
- `src/data/bib.ts` — BibTeX parser + derivations (pure TS, no Vite/React imports so the
  check script can run it under plain Node).
- `src/data/publications.ts` — glue: parses the bib once, exports `PUBLICATIONS`,
  `PUB_SECTIONS`, `PUB_COUNTS`, `SELECTED_PUBLICATIONS`, `makeCvPublicationsSection`.
- `src/data/site.ts` — everything else: `ME`, nav, contacts (email/ORCID/Scholar/
  GitHub/LinkedIn), projects, CV sections. The CV's Publications section is spliced in
  from `publications.ts` — never hand-edit publication data here.
- `src/components/` — About (bio/hero; prose lives in JSX), Publications, Projects,
  Vitae, Header, Footer. `src/components/ui/` — vendored shadcn primitives.
- `public/projects/` — optional project figures; set `image` (src, alt, width, height) on a
  `PROJECTS` entry in `site.ts` (entries without an image get a dashed placeholder).
- `public/og.png` — link preview image, rendered from `scripts/og-image.html` (command
  inside). Regenerate it when the role line or research topics change.
- `public/{publications,cv,teaching}/index.html` — redirects from the old Jekyll URLs.
- Patents (`site.ts`): list only published or registered ones, or ones whose content is
  already public. Unpublished applications stay off the site.
- CV section `collapsed: true` hides the items behind a button on screen. Printing the page
  gives a CV (About + CV, all items expanded) via `print:` classes and `src/index.css`.
- No profile photo and no CV PDF by design (the Vitae download button was removed; if a
  PDF is added later, put it in `public/cv/` and restore the button in `Vitae.tsx`).

## Prerendering

`npm run build` renders the app to HTML (`src/entry-server.tsx`, `scripts/prerender.mjs`)
and the browser hydrates it. The first client render must therefore match the server: do
not read `window`, `document`, `localStorage` or the current date during render. Use
`useSyncExternalStore` with a server snapshot (see `Header.tsx`, `Footer.tsx`).

## Deploy

Pushing to `main` triggers `.github/workflows/deploy.yml`: Node 22 → `npm ci` →
`npm run build` → upload `dist/` as a Pages artifact → `actions/deploy-pages`. There are
NO path filters — every push builds and deploys (the old Jekyll workflow's path-filter
footgun is gone).

- Custom domain `mhsong.cc` is a repository **Pages setting** (Settings → Pages), not
  driven by `public/CNAME` (that file is informational under artifact deploys).
- Migration note (Aug 2026): Pages source was manually switched from "Deploy from a
  branch (gh-pages)" to "GitHub Actions". The legacy `gh-pages` branch is the old Jekyll
  site; rollback = flip the Pages source setting back to it. Once confident, it can be
  deleted (`git push origin --delete gh-pages`).
- If `npm ci` fails in CI after editing `package.json`, re-run `npm install` locally and
  commit the lockfile.
