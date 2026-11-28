# Senova UI for coding agents

Drop this file (or the snippet at the end) into your agent's instructions when building an app with Senova UI.

## Find the right part

- MCP: `node packages/ui/mcp/server.ts` exposes `search_components`, `list_components`, `get_component`, `get_setup`, `get_recipe`.
- Static: `/llms.txt` (index), `/llms-full.txt` (everything with code), `/catalog.json` (structured), `/r/<name>.json` (shadcn registry item).
- Every item has an `agent` note: when to use it, when to pick something else, the props that matter. Read it before choosing.

## Build order

1. Pick a template (`template-*`) or an application shell block (`app-shell`, `sidebar`).
2. Fill pages with blocks (dashboard, CRM, settings, auth, commerce, AI, marketing).
3. Drop down to components for anything custom. Don't rebuild what exists (data grid, kanban, date range picker, command palette...).

## Rules

- React Aria components use `onPress`, not `onClick`. Style state with data attributes: `data-[hovered]:`, `data-[pressed]:`, `data-[selected]:`, `data-[focus-visible]:`, `data-[disabled]:`.
- Colours: semantic tokens only (`bg-background bg-card bg-muted bg-primary text-foreground text-muted-foreground border`, plus `success warning info destructive`, `chart-1..5`). No hex values. Themes and dark mode then work for free.
- Labels: every field gets `label` or `aria-label`; every icon-only button gets `aria-label`.
- Imports: `@/components/ui/<name>`, `@/components/blocks/<name>`, `@/hooks/<name>`, `@/lib/utils` (`cn`).
- Install: `npx shadcn@latest add https://robbylagrav.github.io/senova-tools/r/<name>.json` (once per project: `theme.json`).

## Recipes

- **CRM**: `template-crm-app`, or `sidebar` + `crm-*` blocks; `data-grid` for contacts, `kanban` for pipeline, `sheet` for record detail, `activity-feed`, `chart-card`.
- **Dashboard**: `app-shell` + `page-header` + `stat` + `chart-card` (`line-chart`, `bar-chart`, `donut-chart`) + `data-grid` + `date-range-picker`.
- **Landing page**: `navbar-*`, `hero-*`, `logos-*`, 2-3 `features-*`, `testimonials-*`, `pricing-*`, `faq-*`, `cta-*`, `footer-*`.
- **SaaS**: `auth-*`, onboarding `checklist`, `settings-*`, `usage-meter`, `toast`, `command`.
- **AI app**: `ai-*` blocks, `shimmer-text` for thinking, `code-block`, `markdown`.
