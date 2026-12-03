var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Check, Copy } from "@/components/ui/icons"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "useCopyToClipboard",
  description: "Copy text with one call and get a short-lived copied flag for instant feedback.",
  category: "Hooks",
  tags: ["clipboard", "copy", "paste", "share", "hook"],
  agent: "const { copy, copied } = useCopyToClipboard(); call copy(text) from onPress and swap the icon while copied is true. timeout sets how long copied stays true; onCopy/onError callbacks. Falls back to execCommand when the Clipboard API is missing.",
} satisfies Meta

function CopyField({ label, value }: { label: string; value: string }) {
  const { copy, copied } = useCopyToClipboard()
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex h-9 items-center overflow-hidden rounded-lg border bg-muted/40 pl-3 shadow-xs">
        <code className="min-w-0 flex-1 truncate font-mono text-sm">{value}</code>
        <Button variant="ghost" size="icon-sm" className="mr-0.5" aria-label={copied ? "Copied" : \`Copy \${label}\`} onPress={() => copy(value)}>
          <span className="relative size-4">
            <Copy className={cn("absolute inset-0 transition-all duration-200", copied && "scale-50 opacity-0")} />
            <Check className={cn("absolute inset-0 text-success transition-all duration-200", !copied && "scale-50 opacity-0")} />
          </span>
        </Button>
      </div>
    </div>
  )
}

export default function Example() {
  const { copy, copied } = useCopyToClipboard({ timeout: 2000 })
  return (
    <div className="flex w-full max-w-md flex-col gap-5 rounded-xl border bg-card p-5 shadow-xs">
      <CopyField label="Publishable key" value="pk_live_51Nx8Q2LkT9vRw3aYb" />
      <CopyField label="Webhook URL" value="https://api.northwind.io/hooks/stripe" />
      <div className="flex items-center gap-3 border-t pt-4">
        <Button variant={copied ? "soft" : "outline"} onPress={() => copy("npx senova add theme-provider")}>
          {copied ? <Check /> : <Copy />} {copied ? "Copied!" : "Copy install command"}
        </Button>
        <span aria-live="polite" className="text-sm text-muted-foreground">{copied ? "Paste it in your terminal" : ""}</span>
      </div>
    </div>
  )
}
`;export{e as default};