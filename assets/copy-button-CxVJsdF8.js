var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { CopyButton } from "@/components/ui/copy-button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Copy Button",
  description: "Copies text to the clipboard with an animated copy-to-check morph and a screen reader announcement.",
  category: "Actions",
  tags: ["clipboard", "copy", "code", "snippet", "api key"],
  agent: "Use next to code snippets, API keys, links or IDs. Props: value (string or function), label for a text button (omit for icon-only), variant/size from Button, onCopy callback, timeout.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
        <div className="flex items-center justify-between border-b bg-muted/50 py-1.5 pl-4 pr-1.5">
          <span className="font-mono text-xs text-muted-foreground">Terminal</span>
          <CopyButton value="npx shadcn add @senova/date-picker" />
        </div>
        <pre className="overflow-x-auto px-4 py-3 font-mono text-[13px]">
          <span className="text-muted-foreground select-none">$ </span>npx shadcn add @senova/date-picker
        </pre>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Secret key</span>
        <div className="flex h-9 items-center gap-2 rounded-lg border bg-background pl-3 pr-1 shadow-xs">
          <code className="flex-1 truncate font-mono text-[13px] text-muted-foreground">sk_live_51Nf9••••••••••••••Qz7T</code>
          <CopyButton value="sk_live_51Nf9xK2mVq8sLr3Qz7T" size="icon-xs" />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <CopyButton value="https://acme.dev/invite/7Hq2Lm" label="Copy invite link" variant="outline" />
        <CopyButton value="ORD-48213" label="Copy order ID" variant="soft" copiedLabel="Order ID copied" />
      </div>
    </div>
  )
}
`;export{e as default};