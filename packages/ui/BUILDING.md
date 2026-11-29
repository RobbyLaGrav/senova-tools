# Building Senova UI components and blocks

This is the contract every component, example and block follows. Read it fully before writing code, then read the reference files listed at the end.

## Where files go

| Kind | Path | Exports |
| --- | --- | --- |
| Component | `src/components/<slug>.tsx` | Named exports (components, prop types, variant helpers). No default export. |
| Hook | `src/hooks/use-<name>.ts` | Named export `use<Name>`. |
| Example (one per component or hook) | `src/examples/<slug>.tsx` | `export const meta = {...} satisfies Meta` and `export default function Example()` |
| Block (section, page or whole app) | `src/blocks/<slug>.tsx` | `export const meta = {...} satisfies Meta` and a default export (the block) |

- `<slug>` is kebab-case. An example's slug must equal its component's file name (`components/date-picker.tsx` ↔ `examples/date-picker.tsx`); a hook's example is `examples/use-<name>.tsx`.
- The docs site discovers files by glob; don't edit the registry. One exception: add every new example's slug to a group in `site/src/taxonomy.ts` (the sidebar, index pages, breadcrumbs and Related links read it, and a test fails if a slug is missing or listed twice). Blocks are grouped automatically by category, and Marketing blocks by their slug's first word (hero-, pricing-...).
- Each component file is one registry item. Put each distinct, separately useful component in its own file (`line-chart.tsx`, `bar-chart.tsx`), with shared internals in a file both import (`chart.tsx`).

## Every source file

1. Starts with exactly these two lines:
   ```ts
   // SPDX-License-Identifier: MIT
   // Copyright (c) 2026 Senova Systems LLC and contributors
   ```
2. Then `"use client"` on its own line if the file uses hooks, state, effects, event handlers or React Aria interactive components (components and blocks; not needed in examples).
3. Imports use these aliases only (they match a default shadcn project, so `npx shadcn add` works unchanged):
   - `@/lib/utils`: `cn`, `formatCompact`, `formatCurrency`
   - `@/components/ui/<file>` for components, `@/hooks/<file>` for hooks
   - `@/lib/meta` (type `Meta`) in examples and blocks only
   - Never relative imports, never import from `examples/`, `blocks/` (except a Template block may import other blocks via `@/components/blocks/<file>`), or `site/`.
4. Allowed packages: `react`, `react-dom`, `react-aria-components`, `react-aria`, `react-stately`, `@internationalized/date`, `class-variance-authority`, `clsx`, `tailwind-merge`. Nothing else. No new dependencies.
5. No side effects at module top level (no `window`/`document` access outside effects or handlers). Must be SSR-safe.

## Components

- **Accessibility first.** For anything interactive, build on `react-aria-components` (Button, ToggleButton, Checkbox, RadioGroup, Switch, Slider, TextField, NumberField, SearchField, ComboBox, Select, Autocomplete, Menu, Popover, Dialog, Modal, Tooltip, Tabs, Tree, Table, GridList, TagGroup, Calendar, DatePicker, ColorPicker, DropZone, FileTrigger, Toolbar, Disclosure, Breadcrumbs, Link, Meter, ProgressBar, Toast APIs, useDragAndDrop ...). Use `react-aria` hooks when you need lower-level control. Never hand-roll focus traps, roving tabindex or listbox keyboard logic.
- Use `onPress`, not `onClick`, on React Aria buttons.
- **Styling:** Tailwind v4 classes with the design tokens only. No hex/rgb colours in components (brand icons and illustrative SVG in blocks are the exception). Tokens:
  `background foreground card card-foreground popover popover-foreground primary primary-foreground secondary secondary-foreground muted muted-foreground accent accent-foreground destructive destructive-foreground success success-foreground warning warning-foreground info info-foreground border input ring chart-1..chart-5 sidebar sidebar-foreground sidebar-primary sidebar-primary-foreground sidebar-accent sidebar-accent-foreground sidebar-border sidebar-ring brand-from brand-to`
  Use opacity modifiers freely (`bg-primary/10`). Gradients: `bg-gradient-to-r from-brand-from to-brand-to`. Fonts: `font-sans`, `font-mono`, `font-display` (serif display face for editorial headings). Radius: `rounded-sm..2xl` follow `--radius`. Shadows: `shadow-xs..xl`.
- Dark mode must work with no extra code: tokens switch automatically. If you use `white`/`black` overlays check both modes. Use `dark:` sparingly.
- **React Aria state styling** uses data attributes: `data-[hovered]: data-[pressed]: data-[focus-visible]: data-[focused]: data-[focus-within]: data-[selected]: data-[disabled]: data-[invalid]: data-[open]: data-[expanded]: data-[dragging]: data-[drop-target]: data-[entering]: data-[exiting]: data-[placement=bottom]:` and `group-data-[...]:`. Focus rings: `data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring` (or `ring-ring/40` with `border-ring` for inputs).
- When a React Aria component's `className` may be a function, merge with `composeRenderProps(className, (c) => cn(base, c))` imported from `react-aria-components`.
- **Reuse shared pieces** instead of re-styling: `inputStyles`, `Label`, `FieldDescription`, `FieldError`, `FieldGroup` (`@/components/ui/field`); `popoverSurface`, `PopoverSurface`, `Popover` (`@/components/ui/popover`); `ListBox`, `ListBoxItem`, `itemStyles` (`@/components/ui/list-box`); `buttonVariants`, `Button`, `LinkButton`; `overlayStyles`, `DialogContent` (`@/components/ui/dialog`); `Badge`, `Avatar`, `AvatarGroup`, `Separator`, `Spinner`, `Card*`, `TextField`, `Input`, `TextArea`, `Select`.
- Animations available as utilities: `animate-fade-in animate-fade-out animate-zoom-in animate-zoom-out animate-slide-in-top animate-slide-in-bottom animate-slide-in-left animate-slide-in-right animate-slide-out-left animate-slide-out-right animate-slide-out-bottom animate-rise animate-shimmer animate-marquee animate-marquee-vertical animate-float animate-gradient animate-pulse-soft animate-spin-slow animate-blink animate-accordion-down animate-accordion-up animate-ping-slow animate-wiggle`. Easing: `ease-out-expo`, `ease-spring`. Reduced motion is handled globally.
- Variants with `cva`; export the variants helper (`fooVariants`) when useful to others.
- Export a `FooProps` interface for the main component and accept `className` (and `...props` spread onto the root).
- One-line JSDoc on every main export saying what it is and the key usage rule. That text feeds the docs and AI agents.
- **Icons:** import from `@/components/ui/icons` (Senova Icons, 900+ original icons, names like `ArrowRight`, `ChevronDown`, `Search`, `Trash2`; browse at /icons). Add `animate` for motion and `variant="duotone"` for tiles. Brand marks (GitHub, Google, X, LinkedIn, Apple) are in `@/components/ui/brand-icons`. Need a new icon? Add it to `src/icons/*.ts` following ICONS.md.
- React 19: `ref` is a regular prop; no `forwardRef` needed.
- **Never `el.scrollIntoView()` to follow content** (a chat sticking to its newest message, jumping to a section): it also scrolls every page around it, including the docs page that embeds the block in an iframe, so the visitor gets yanked down the page. Use `scrollWithin(el, "end" | "start" | "nearest")` from `@/lib/utils`, which only moves the element's own scrolling box.
- React Aria slider and colour thumbs already position themselves with `translate(-50%, -50%)`: don't add `-translate-x/y-1/2` or they sit offset.
- In react-aria-components 1.22+, prefer the field APIs (`CheckboxField`/`CheckboxButton`, `RadioField`/`RadioButton`, `SwitchField`/`SwitchButton`); the old Checkbox/Radio/Switch are deprecated. Import hooks like `useControlledState` from their own entry points, not the `react-stately` root.

## Examples

```tsx
// SPDX header (2 lines)
import { Thing } from "@/components/ui/thing"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Thing",                       // Title Case
  description: "One sentence on what it is and what makes it good.",
  category: "Inputs",                   // one of COMPONENT_CATEGORIES in src/lib/meta.ts
  tags: ["keyword", "synonym"],
  agent: "When to use it, when to use something else instead, and the 2-3 props that matter.",
} satisfies Meta

export default function Example() { ... }
```

- `meta` must be a plain object literal (strings, arrays, numbers, booleans): it is parsed without running the file.
- The example renders centred in a preview about 900px wide and 380px tall (it may be taller). Show the component's range: main variants and states, in a tidy composition.
- Realistic content: real-looking names, numbers, product copy. Never lorem ipsum, never "Item 1".
- Must render with no props from outside and no errors or warnings in the console.
- **Every control shows what it does.** No dead buttons: destructive actions (Delete, Remove, Revoke, Archive) open a confirm (AlertDialog or confirm-popover) and then really remove the item; Save / Send / Submit show the result (a toast from `@/components/ui/toast`, a success state or the data updating); toggles toggle; formatting buttons really format the text; copy copies; links in a demo go somewhere or show a toast. `scripts/audit-dead-buttons.mjs` clicks every button and lists the ones that change nothing.
- **Fits its frame:** no horizontal overflow at the ~880px preview width or at 390px (`scripts/audit-fit.mjs`).

## Blocks

```tsx
export const meta = {
  title: "Pricing: three tiers with toggle",   // "<Kind>: <distinguishing trait>"
  description: "...",
  category: "Marketing",                       // one of BLOCK_CATEGORIES
  tags: [...],
  agent: "What page it belongs on and what to replace (copy, data, handlers).",
  height: 720,                                  // preview height in px
} satisfies Meta

export default function PricingThreeTiers() { ... }
```

- A block is full-width and owns its background (`bg-background` or a section surface). It is previewed in an iframe at desktop, tablet (768px) and phone (390px) widths: **must be responsive** (mobile first, `sm: md: lg: xl:`), no horizontal scroll at 390px.
- Built from `@/components/ui/*` components wherever one fits. Small private sub-components inside the block file are fine.
- **Daylight blocks** (the photo-led style): set `data-theme="daylight"` on the root, use only tokens (`text-info` is the assistant, `text-success` done, `text-warning` late), `font-display` for serif headings, and real photos through `daylightPhoto(name)` from `@/components/blocks/template-daylight-crm`. The assistant appears as one evidence-backed suggestion (what it noticed, the evidence, the exact changes, Accept / Not now, then a toast with Undo), never as a mascot or chat window. Photos must have a licence that allows commercial use (CC0, CC BY, CC BY-SA, or your own); add each one to `public/photos/daylight/CREDITS.md` and `credits.json`.
- Data lives in typed constants at the top of the file so agents can swap it.
- No external images or network requests. Use gradients, inline SVG, CSS mockups, initials avatars (`Avatar`), and generated patterns. Product screenshots: build a small faithful CSS mockup.
- Application blocks (dashboards, CRM, settings...) must be interactive: tabs switch, filters filter, checkboxes check, dialogs open, and every button does something visible (same rule as examples; destructive actions confirm first).
- Copy should sound like a real, good product. Distinct brand names per block (Northwind, Lumen, Acme, Halcyon, Orbit, Fieldnote...).

## Quality bar

Think Linear, Vercel, Stripe, Raycast. Generous spacing, a clear type hierarchy (tight tracking on headings: `tracking-tight`), quiet borders, one accent used deliberately, purposeful motion. Every component should feel finished in both light and dark mode. No two blocks in a family should look like the same layout with different text.

## Verify before you finish

From `packages/ui` (the dev server is already running on http://127.0.0.1:5173; do not start or stop it):

1. Types, filtered to your files (other people are working in parallel):
   `npx tsc -p tsconfig.json --noEmit 2>&1 | grep -E "src/(components|examples|blocks|hooks)/(slug-a|slug-b|...)\.tsx?"`
   Fix every error in your files.
2. Render: `CONC=3 node scripts/smoke.mjs slug-a slug-b blocks/slug-c ...` must print all clean. (A bare name resolves to the example if one exists, else the block. Use `blocks/<slug>` to be explicit.)
3. Look: `SHOT=/tmp/claude-0/shots-<yourname> CONC=3 node scripts/smoke.mjs ...` saves PNGs; open a good sample with the Read tool (all of them for blocks if you can) and fix anything that looks broken, cramped, misaligned or bland. Also check a couple in dark mode with `DARK=1`.

## Reference files (read these first)

`src/components/button.tsx`, `field.tsx`, `text-field.tsx`, `popover.tsx`, `list-box.tsx`, `select.tsx`, `dialog.tsx`, `card.tsx`, `badge.tsx`, `avatar.tsx`; `src/examples/button.tsx`, `dialog.tsx`; `src/blocks/auth-login-split.tsx`; `src/lib/meta.ts`; `src/styles/theme.css`.
