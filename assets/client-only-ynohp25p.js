var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Monitor } from "@/components/ui/icons"
import { ClientOnly } from "@/components/ui/client-only"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Client Only",
  description: "Render browser-only UI after hydration with a size-matched fallback, avoiding hydration mismatches.",
  category: "Utilities",
  tags: ["ssr", "hydration", "no-ssr", "mounted", "browser only", "next.js"],
  agent: "Wrap components that read window, localStorage, canvas or the user's locale/time zone: <ClientOnly fallback={<Skeleton/>}>. children may be a function so browser code runs only on the client. useIsClient() for the same check in a hook.",
} satisfies Meta

function Fallback() {
  return <div className="h-[140px] animate-pulse-soft rounded-xl bg-muted" />
}

export default function Example() {
  return (
    <div className="grid w-full max-w-xl gap-4">
      <ClientOnly fallback={<Fallback />}>
        {() => (
          <div className="rounded-xl border bg-card p-5 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-medium"><Monitor className="size-4 text-primary" /> Your environment</div>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Time zone</dt><dd className="truncate">{Intl.DateTimeFormat().resolvedOptions().timeZone}</dd>
              <dt className="text-muted-foreground">Locale</dt><dd>{navigator.language}</dd>
              <dt className="text-muted-foreground">Viewport</dt><dd className="tabular-nums">{window.innerWidth} × {window.innerHeight}</dd>
              <dt className="text-muted-foreground">Pixel ratio</dt><dd className="tabular-nums">{window.devicePixelRatio}×</dd>
            </dl>
          </div>
        )}
      </ClientOnly>
      <p className="text-center text-sm text-muted-foreground">On the server this renders a skeleton of the same height, so nothing shifts.</p>
    </div>
  )
}
`;export{e as default};