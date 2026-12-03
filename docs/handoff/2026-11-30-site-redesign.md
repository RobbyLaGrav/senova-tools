# Handoff: Senova UI site redesign (picked up from a previous agent session)

Written 2026-11-30 for the next coding agent. Read this whole file before doing anything.

## Who and what

- Owner: Rob (repo `RobbyLaGrav/senova-tools`). You are working for Rob through a teammate's account with the same access.
- Product: **Senova UI**, an open-source (MIT) React component library in `packages/ui`: React 19, react-aria-components,
  Tailwind CSS v4 (OKLCH tokens), a shadcn-compatible registry, an MCP server, llms.txt, and a docs site.
- Live site: https://robbylagrav.github.io/senova-tools/ (GitHub Pages, base path `/senova-tools/`).
- Current size: 322 components + 12 hooks, 274 blocks (incl. 12 templates), 936 animated icons, 7 themes + the Daylight theme.

## Where things stand right now

`main` is up to date and deployed (last merged: PR #36, "drive mode" components + crew drive-mode app).

**This branch (`redesign/site-directions`) is NOT merged and must not be merged or deployed until Rob picks a direction.**
It holds two things, both local experiments Rob asked to keep off the live site:

1. **A first-pass polish of the current site** (Rob said it "looks pretty much the same" and asked for a complete
   redesign instead, so treat this as optional raw material, not the plan):
   - `site/src/brand/hero.tsx`: proof row under the SENOVA wordmark (copyable install command, stack, live counts).
   - `site/src/brand/site-nav.tsx`: visible "Search ⌘K" pill, wider nav.
   - `site/src/pages/home.tsx`: reordered sections; new "sections" tile grid; removed the stats card and "Included".
   - `site/src/pages/catalog.tsx`: components index section tiles; component page install row + preview toolbar
     (width: full/tablet/phone; colours: auto/light/dark).
   - `site/src/pages/templates.tsx`: featured template (Daylight CRM) + descriptions on cards.
   - `site/src/parts/shell.tsx` + `main.tsx`: multi-column footer with live counts.
2. **Three complete redesign directions** on hidden routes (not linked anywhere), all built from the library's own real
   components/blocks/photos, keeping the crimson brand and the binary cursor trail:
   - `/lab/a` **Workbench** (`site/src/lab/a-workbench.tsx`): dark product surface, sticky slim top bar, hero = working
     playground (5 tabs; prompt types out; the real component renders; "Parts used" + install), library browser,
     side-scrolling screens, agent band.
   - `/lab/b` **Editorial** (`site/src/lab/b-editorial.tsx`): the Daylight language Rob approved earlier. Full-bleed
     photo, Fraunces serif headline, the live Daylight CRM template overlapping the photo, "start small or start
     finished", photo + app-screen pairs, promises, photo CTA.
   - `/lab/c` **The Wall** (`site/src/lab/c-wall.tsx`): hero is drifting columns of live components behind "What are you
     building?"; the search filters the wall live with a count; black band; big template previews.
   - Shared helpers: `site/src/lab/shared.tsx` (`Live`, `Screen`, `useTyped`, `COUNTS`, `Mark`). Routes wired in
     `site/src/main.tsx` (`LAB` map).

**Waiting on Rob:** which direction (A, B, C or a mix, e.g. B's hero + A's playground). Then roll that design through the
WHOLE site: nav, home, components index, component pages, blocks index/pages, templates, docs, themes, icons, agents,
footer. Send screenshots (desktop 1440 + phone 390, light + dark) before committing anything to main, and ask him to
confirm. Do not deploy until he says so.

## How to run and check

```bash
cd packages/ui && npm ci   # from repo root: npm ci
npx vite --host 127.0.0.1 --port 5173      # dev server (packages/ui)
npm run registry                            # regenerates registry, src/index.ts, site meta (after adding components/blocks)
npx tsc -p tsconfig.json --noEmit           # typecheck (includes site/src)
node scripts/smoke.mjs                      # every example renders (expect 606/606)
node scripts/audit-layout.mjs [slugs]       # overlap/overflow at 360/640/900; BOX=360 WIDTHS= for narrow boxes; KIND=blocks
node scripts/audit-dead-buttons.mjs [slugs] # BASE=http://127.0.0.1:5173
```
Playwright + Chromium are preinstalled in the cloud sessions (`require('playwright')`, `chromium.launch()`).
Screenshot by visiting `http://127.0.0.1:5173/<route>`; single examples/blocks render alone at `/view/components/<slug>`
and `/view/blocks/<slug>`. Reveal animations use `animation-timeline: view()`; for full-page shots inject
`.reveal,.reveal-scale{animation:none!important;opacity:1!important}`.

Root `npm test` has one known unrelated failure (a floating-point check in `packages/seedrun`); CI is green.

## Ship flow (only when Rob approves)

Branch → push → open PR with `gh api repos/RobbyLaGrav/senova-tools/pulls` (GraphQL is blocked in these sessions) →
wait for check run `test` → squash merge via `gh api -X PUT .../pulls/<n>/merge -f merge_method=squash` → the
"Senova UI site" workflow publishes to gh-pages. Rob has approved merging library work in general ("merge and
continue"), but **the redesign specifically needs his pick and his OK first**.

## Rob's standing rules and taste (important)

- Open source only **MIT or Apache-2.0** for anything copied or served; deps may also be BSD/ISC.
- **Inspiration yes, copying no.** Fly.io and Claude are fine as inspiration; never copy layouts/names one for one. No
  borrowed trademarks in names (e.g. "Live Activities" became `live-status`; drive mode is "car display", never
  "CarPlay"). Don't write "like X" / "vs X" in code or docs.
- **Legal photos only** (current ones: Wikimedia Commons CC BY / CC BY-SA, credits in
  `packages/ui/public/photos/daylight/CREDITS.md`; keep attribution visible).
- He rejected code-drawn SVG "illustration" heroes as "AI slop". He likes real product UI, real photography, calm
  editorial type (the Daylight direction), and things that actually work when clicked.
- Don't deploy prototypes unless he says so. Keep experiments local/on a branch.
- Keep the crimson Senova brand and the binary cursor trail (`site/src/brand/binary-field.tsx`; Rob asked earlier for it
  to be faint and more transparent over surfaces).
- He wants a lot of output ("add a lot more"), apps as well as websites, and layouts that make sense at every width.
- Never put his private details (email etc.) in requests to outside services.
- Plain-English summaries; show screenshots and ask "does this look right?" before moving on.

## Library conventions you must follow

- Container queries, not screen breakpoints, inside components and blocks (`@container`, named containers like
  `@container/form`). The BOX audit (`BOX=360 WIDTHS=`) catches layouts that break in a narrow box on a wide screen.
- Taxonomy: `site/src/taxonomy.ts` (`COMPONENT_SECTIONS`, `BLOCK_SECTIONS`); a test requires every example to appear
  exactly once. Categories in `src/lib/meta.ts`.
- Each component: `src/components/<slug>.tsx` + `src/examples/<slug>.tsx` with `meta` (title, description, category,
  tags, agent note). Blocks: `src/blocks/<slug>.tsx` with `meta` (category, height). SPDX MIT header on every file.
- Overlays use `UNSAFE_PortalProvider` to stay inside themed/framed areas; scroll with `scrollWithin`, never
  `scrollIntoView`; motion via CSS / View Transitions (catch skipped-transition promises); respect reduced motion.
- `Fit` (site/src/parts/preview.tsx) scales previews: `mode`, `minScale`, `onCropChange` (guarded to avoid loops).

## Other open items

- Older design-era prototypes live on branch `lab/living-ink` (`packages/ui/lab`: v1, field-notes, instrument, fluid,
  storybook, daylight). Not deployed; Daylight from there was approved and shipped.
- Possible follow-ups mentioned to Rob, not requested yet: masonry / description-list / StatGroup still use screen
  breakpoints; the docs sidebar switches to mobile by screen width.
- senovasys.com/studio (separate repo, the Senova Systems site) still needs Rob to run
  `fly deploy -a senova-systems --remote-only` from his own machine.
- Rob also asked about Apple CarPlay: real CarPlay apps are native, template-only, category-restricted and need
  Apple's entitlement; the library ships web "drive mode" parts for mockups and in-app driving modes instead.

## Suggested next step

1. Check out this branch, run the dev server, open `/lab/a`, `/lab/b`, `/lab/c` and the current `/`.
2. Ask Rob which direction (or mix) he wants, if he hasn't told you yet.
3. Build the chosen design across every page on this branch, screenshot everything (desktop/phone, light/dark),
   send them to him, and only merge/deploy after he approves.
