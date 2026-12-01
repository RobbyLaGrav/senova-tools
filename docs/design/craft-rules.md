# Senova craft rules

Small details that most people never name but everyone feels. Each rule below holds across the library (components,
blocks, examples) and the docs site, and each one is measured in a real browser by `packages/ui/scripts/audit-craft.mjs`
(the in-page checks live in `scripts/inspect-craft.mjs`). The audit measures what a person sees or feels, not which
class was used, so a rule holds however a part is written.

```bash
cd packages/ui
npx vite --host 127.0.0.1 --port 5173 &
node scripts/audit-craft.mjs                    # everything; prints a table, writes craft.json
RULES=concentric,contrast node scripts/audit-craft.mjs card dialog   # some rules, some examples
```

Where a rule can be made true once for everything, it lives in `src/styles/theme.css` (base layer, tokens and the
`nest` utilities). Where it depends on a part's layout, the part follows it and the audit checks it.

| # | Rule | What it means | Why it matters | How it is kept |
|---|---|---|---|---|
| 1 | **Concentric corners** | A shape inside another shape's curve takes the outer radius minus the gap: `r = R − p`. | Matching curves share a centre; mismatched ones look pinched or bloated, even when nobody can say why. | `nest` utility (`--nest-r`, `--nest-p`, children use `rounded-nested`); audit measures every nested corner. |
| 2 | **Steady numbers** | Figures use tabular digits. | Prices, timers and counters don't jitter sideways as digits change, and columns line up. | Base layer: tabular figures everywhere except running prose. |
| 3 | **Comfortable targets** | Every control is at least 24 × 24 px, or spaced so it can't be mis-tapped (WCAG 2.5.8). | Small targets cause mis-taps and are an accessibility failure. | Audit, per control. |
| 4 | **Visible focus** | Every control looks different when reached by keyboard. | Keyboard users need to see where they are. | Audit tabs through every example. |
| 5 | **Hover only with a mouse** | Hover styles apply only on devices that can hover. | On phones, hover styles stick after a tap and look broken. | Tailwind's `hover:` is already wrapped; audit reads every stylesheet. |
| 6 | **Calm motion** | With "reduce motion" on, nothing moves for long or loops. | Motion can make some people unwell. | Base layer; audit runs with reduced motion. |
| 7 | **No zoom on tap** | Text fields are at least 16 px on touch screens. | iPhones zoom the page into smaller fields and don't zoom back. | Base layer for coarse pointers. |
| 8 | **Instant taps** | Controls opt out of double-tap zoom. | Taps register without delay. | Base layer `touch-action: manipulation`. |
| 9 | **Scroll stays put** | Inner scrollers don't hand their scroll on to the page. | Scrolling a menu or a dialog to its end doesn't drag the page behind it. | Base layer on scroll utilities; audit measures every scroller. |
| 10 | **Steady page** | The scrollbar's space is always reserved. | Opening a dialog doesn't make the page jump sideways. | Base layer `scrollbar-gutter: stable`. |
| 11 | **Balanced headings, no lone words** | Headings balance their lines; paragraphs avoid a last word on its own. | Text looks set by hand. | Base layer. |
| 12 | **Readable line length** | Running text stays under about 85 characters a line. | Long lines tire the eye and lose the reader's place. | Audit. |
| 13 | **Cut-off text can be read** | Anything truncated with "…" has its full text available. | People can still read the whole name, title or path. | Audit; parts add a `title` or tooltip. |
| 14 | **Every picture described** | Images have `alt` (empty when decorative). | Screen reader users get the picture's meaning. | Audit. |
| 15 | **Every icon button named** | Controls without visible text have an accessible name. | Screen reader users hear "Delete", not "button". | Audit. |
| 16 | **Press feedback** | Pressing a button changes how it looks. | The interface confirms the touch before the result arrives. | Base layer press scale; audit forces `:active` on every button. |
| 17 | **Dark mode lifts surfaces** | In dark mode, raised surfaces are lighter than the page, never darker. | Light reads as "closer" in the dark, so depth stays believable. | Tokens; audit in dark mode. |
| 18 | **Readable contrast** | Text is 4.5:1 against its background, large text 3:1 (WCAG 1.4.3). | Everyone can read it, in sunlight too. | Tokens; audit in light and dark. |
| 19 | **Safe-area edges** | Anything fixed to the bottom pads for the phone's home indicator. | Buttons don't sit under the system gesture bar. | `pb-safe` utility; source check. |
| 20 | **Brand-coloured native controls** | Native checkboxes, radios, ranges and progress bars use the brand colour. | No stray browser-blue in a crimson interface. | Base layer `accent-color`. |
| 21 | **The right keyboard** | Email, phone, number and web-address fields bring up the matching phone keyboard, and passwords autofill. | Fewer taps and fewer typos on phones. | Audit. |
| 22 | **Anchors land in view** | Linked headings stop below a sticky header. | "Jump to section" doesn't hide the heading under the bar. | Base layer `scroll-margin-top`. |
| 23 | **Spacing on the grid** | Padding and gaps are multiples of 4 px, with 2 px half steps. | Rhythm: things line up across components without anyone measuring. | Audit. |
| 24 | **Big type sits tighter** | Text at 30 px and above has negative letter spacing. | Large type looks loose at default spacing; tightening it looks deliberate. | Type tokens; audit. |
| 25 | **No grey tap flash** | No browser tap highlight; parts show their own pressed state. | The grey flash on mobile looks like a web page, not an app. | Base layer. |

## Concentric corners in practice

```tsx
// The outer box sets its radius and padding once; anything inside that touches the padding takes the matching radius.
<div className="nest [--nest-r:24px] [--nest-p:8px] bg-card">
  <img className="rounded-nested" … />
</div>
```

`nest` sets `border-radius: var(--nest-r)` and `padding: var(--nest-p)` and exposes `--nest-inner`
(`max(0px, R − p)`), which `rounded-nested` reads. Nesting another `nest` inside continues the chain:
`[--nest-r:var(--nest-inner)]`.
