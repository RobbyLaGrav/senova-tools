var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Sparkles } from "@/components/ui/icons"
import { Typewriter } from "@/components/ui/typewriter"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Typewriter",
  description: "Types and deletes phrases with human-feeling timing and a caret that only blinks while idle.",
  category: "Motion",
  tags: ["typing", "typed", "caret", "cursor", "prompt", "hero"],
  agent: "Use <Typewriter phrases={[...]} /> for hero taglines or AI prompt placeholders. typeSpeed/deleteSpeed/pause in ms, loop (default true), caret: bar, block, underscore, none. Screen readers get the full phrase.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-10">
      <h2 className="w-full text-4xl font-semibold leading-tight tracking-tight">
        The workspace for
        <br />
        <Typewriter className="text-primary" phrases={["product teams.", "solo founders.", "remote studios.", "people who ship."]} />
      </h2>
      <div className="w-full rounded-2xl border bg-card p-2 shadow-md">
        <div className="flex items-center gap-3 rounded-xl bg-muted/50 px-4 py-3.5 text-[15px]">
          <Sparkles className="size-4 shrink-0 text-primary" />
          <Typewriter
            className="text-muted-foreground"
            caret="block"
            caretClassName="bg-muted-foreground/60"
            typeSpeed={35}
            phrases={["Summarise yesterday's support tickets", "Draft a launch email for the iOS app", "Find invoices over $5,000 from Q3"]}
          />
        </div>
      </div>
      <div className="w-full rounded-xl border bg-foreground px-4 py-3 font-mono text-sm text-background">
        <span className="text-background/50">~/acme $ </span>
        <Typewriter caret="underscore" caretClassName="bg-background" phrases={["npx senova add data-table", "npm run deploy -- --prod"]} />
      </div>
    </div>
  )
}
`;export{e as default};