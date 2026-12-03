var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { FileTrigger } from "react-aria-components"
import { ArrowUp, Paperclip } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { TextareaAutosize } from "@/components/ui/textarea-autosize"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Textarea Autosize",
  description: "A textarea that grows with its content between min and max rows, with a live character counter.",
  category: "Inputs",
  tags: ["textarea", "autosize", "auto grow", "multiline", "counter", "composer"],
  agent: "Use for comments, bios, chat composers and descriptions. Props: minRows, maxRows, maxLength + showCount, value/onChange, label, description. For a fixed-size field use TextField multiline.",
} satisfies Meta

export default function Example() {
  const [msg, setMsg] = useState("")
  const [files, setFiles] = useState<string[]>([])
  const [picking, setPicking] = useState(false)
  return (
    <div className="grid w-full max-w-2xl items-start gap-8 @xl:grid-cols-2 @xl:gap-10">
      <TextareaAutosize
        label="Bio"
        defaultValue="Product designer at Northwind. Previously building design systems at Lumen. I care about type, motion and accessible defaults."
        maxLength={160}
        showCount
        description="Shown on your public profile."
        minRows={3}
      />
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Message Orbit</span>
        <div className="rounded-2xl border bg-card p-2 shadow-sm transition-shadow focus-within:shadow-md">
          <TextareaAutosize
            aria-label="Message"
            placeholder="Ask Orbit anything… (try pasting a few paragraphs)"
            value={msg}
            onChange={setMsg}
            minRows={1}
            maxRows={6}
            textAreaClassName="border-0 bg-transparent shadow-none data-[focused]:ring-0 px-2"
          />
          <div className="flex items-center justify-between px-1 pt-1">
            <FileTrigger allowsMultiple onSelect={(list) => { setPicking(false); if (list) setFiles((f) => [...f, ...Array.from(list).map((x) => x.name)]) }}>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Attach file"
                onPress={() => {
                  setPicking(true)
                  window.addEventListener("focus", () => window.setTimeout(() => setPicking(false), 300), { once: true })
                }}
              >
                <Paperclip />
              </Button>
            </FileTrigger>
            <Button size="icon-sm" aria-label="Send" isDisabled={!msg.trim()} className="rounded-full" onPress={() => { toast.success("Message sent", { description: files.length ? \`With \${files.length} attachment\${files.length > 1 ? "s" : ""}.\` : msg.trim().slice(0, 60) }); setMsg(""); setFiles([]) }}><ArrowUp /></Button>
          </div>
        </div>
        <p className="px-1 text-xs text-muted-foreground" aria-live="polite">{picking ? "Choose a file in the dialog…" : files.length ? \`Attached: \${files.join(", ")}\` : "Grows up to six lines, then scrolls."}</p>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};