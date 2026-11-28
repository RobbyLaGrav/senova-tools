# Senova UI

Accessible React components, layouts, full app blocks and animated icons, built so people **and coding agents** can ship a whole product, not just the buttons.

- **Components:** inputs, pickers, overlays, navigation, data display, charts, media, typography, motion and hooks. Interactive components are built on [React Aria](https://react-spectrum.adobe.com/react-aria/), so keyboard, screen reader, touch, RTL and i18n behaviour is handled properly.
- **Blocks:** landing-page sections, application shells, dashboards, CRM, settings, auth, e-commerce, AI, communication, productivity and content pages, plus complete multi-screen app templates.
- **Senova Icons:** an original icon set drawn on one 24px grid, outline and duotone, where every icon has its own motion (`<Bell animate />` rings). Props match lucide-react.
- **Senova Spots:** animated spot illustrations for empty states, success and onboarding.
- **Agent native:** MCP server, `llms.txt`, `llms-full.txt`, `catalog.json` and a "when to use" note on every item.
- **Yours:** plain TypeScript and Tailwind v4 source you copy into your project with the shadcn CLI. Token names match shadcn/ui, so it drops into existing projects.

MIT licensed.

## Install

You need React 19, TypeScript, Tailwind CSS v4 and an `@/*` import alias (Vite or Next.js).

```sh
npx shadcn@latest init                                        # new projects only
npx shadcn@latest add https://robbylagrav.github.io/senova-tools/r/theme.json   # once: tokens, fonts, motion
```

```css
/* app.css */
@import "tailwindcss";
@import "./styles/senova.css";
```

Then add anything:

```sh
npx shadcn@latest add https://robbylagrav.github.io/senova-tools/r/data-grid.json
npx shadcn@latest add https://robbylagrav.github.io/senova-tools/r/template-crm-app.json
npx shadcn@latest add https://robbylagrav.github.io/senova-tools/r/icons.json
```

## Two-minute example

```tsx
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { Sparkles } from "@/components/ui/icons"

export function InviteDialog() {
  return (
    <Dialog>
      <Button variant="gradient"><Sparkles animate /> Invite teammate</Button>
      <DialogContent>
        {({ close }) => (
          <>
            <DialogHeader><DialogTitle>Invite a teammate</DialogTitle></DialogHeader>
            <TextField label="Email" type="email" isRequired autoFocus />
            <DialogFooter>
              <Button variant="outline" onPress={close}>Cancel</Button>
              <Button onPress={close}>Send invite</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
```

Focus is trapped and restored, Escape closes, the field validates, and it all works in dark mode and every theme.

## For coding agents

```sh
claude mcp add senova-ui -- node /path/to/senova-tools/packages/ui/mcp/server.ts
```

Tools: `search_components`, `list_components`, `get_component` (guidance, example, full source), `get_setup`, `get_recipe` (crm, dashboard, landing, saas, ecommerce, ai). Set `SENOVA_REGISTRY=https://robbylagrav.github.io/senova-tools` to read the hosted registry. Without MCP, point the agent at `/llms.txt`. Rules and recipes for agents: [AGENTS.md](AGENTS.md).

## Theming

Colours are OKLCH CSS variables with shadcn names plus `success`, `warning`, `info`, `chart-1..5`, `sidebar-*` and a brand gradient. Built-in themes: set `data-theme="ink|ocean|forest|violet|rose|amber"` on `<html>`; dark mode is the `dark` class. The site has a theme builder that writes the CSS for you.

## Develop

```sh
cd packages/ui
npm run dev                  # docs site: landing, components, blocks, templates, icons, themes
npm run registry             # public/r/*.json, catalog.json, llms.txt, src/index.ts
node scripts/build-icons.ts  # compile src/icons/*.ts into components/icons.tsx
npm run smoke                # render every item in Chromium, report runtime errors
node --test test/registry.test.ts  # contract tests over every source file
npm run build                # registry + static site in dist/site
```

How components, examples and blocks are written: [BUILDING.md](BUILDING.md). How icons are drawn: [ICONS.md](ICONS.md).

## Dependencies

| Package | Licence | Why |
| --- | --- | --- |
| react-aria-components, react-aria, react-stately, @internationalized/date | Apache-2.0 | Behaviour and accessibility |
| class-variance-authority | Apache-2.0 | Variant styles |
| clsx, tailwind-merge | MIT | Class names |
| sugar-high | MIT | Code highlighting on the docs site |

Charts, icons, illustrations, motion and the MCP server have no third-party dependencies.

## Licence

MIT © 2026 Senova Systems LLC and contributors. See [LICENSE](LICENSE).
