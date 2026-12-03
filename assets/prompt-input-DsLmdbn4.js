var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import type { Key } from "react-aria-components"
import { Bot, FileSpreadsheet, FileText, Languages, ListChecks, PenTool, Search, Sparkles } from "@/components/ui/icons"
import { ModelPicker, type ModelOption } from "@/components/ui/model-picker"
import { AttachmentChip, PromptInput, type PromptAttachment, type PromptCommand, type PromptMention, type PromptSubmit } from "@/components/ui/prompt-input"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Prompt Input",
  description: "The AI chat composer: grows as you type, attachments as chips (picker or drop), a \\"/\\" command menu and \\"@\\" mentions, a model chip, and a send button that becomes Stop.",
  category: "AI",
  tags: ["composer", "chat input", "slash commands", "mentions", "attachments", "llm", "textarea"],
  agent: "Use as the message box of any assistant or agent UI. Handle \`onSubmit({ text, attachments, command })\`; set \`isGenerating\` while the reply streams and handle \`onStop\`. Pass \`commands\` for the \\"/\\" menu, \`mentions\` (with \`group\`) for \\"@\\", and a <ModelPicker variant=\\"chip\\"/> in \`model\`. Enter sends, Shift+Enter adds a line. Pair with SuggestionChips for empty states.",
} satisfies Meta

const COMMANDS: PromptCommand[] = [
  { id: "summarize", label: "Summarize", description: "Summarize a file or thread in five bullets", icon: <ListChecks /> },
  { id: "research", label: "Research", description: "Search the web and cite sources", icon: <Search /> },
  { id: "draft", label: "Draft", description: "Write an email or doc in your voice", icon: <PenTool /> },
  { id: "translate", label: "Translate", description: "Translate into another language", icon: <Languages /> },
  { id: "agent", label: "Agent", description: "Hand the task to a background agent", icon: <Bot /> },
]

const MENTIONS: PromptMention[] = [
  { id: "f1", label: "Q3 board deck.pdf", description: "Updated yesterday", group: "Files", icon: <FileText /> },
  { id: "f2", label: "Churn by plan.csv", description: "Shared by Omar", group: "Files", icon: <FileSpreadsheet /> },
  { id: "p1", label: "Dana Whitfield", description: "Finance lead", group: "People" },
  { id: "p2", label: "Omar Haddad", description: "Data analyst", group: "People" },
  { id: "a1", label: "Support triage", description: "Agent · reads the support inbox", group: "Agents", icon: <Sparkles /> },
]

const MODELS: ModelOption[] = [
  { id: "atlas-2-pro", name: "Atlas 2 Pro", provider: "Senova", description: "Careful analysis, long files", speed: 3, quality: 5, cost: 3, context: 1_000_000 },
  { id: "atlas-2-flash", name: "Atlas 2 Flash", provider: "Senova", description: "Fast everyday answers", speed: 5, quality: 3, cost: 1, context: 256_000, tags: ["New"] },
  { id: "nimbus-4", name: "Nimbus 4", provider: "Northwind Labs", description: "Code and structured output", speed: 3, quality: 4, cost: 3, context: 200_000 },
]

interface Sent extends PromptSubmit { id: number; model: string }

export default function Example() {
  const [files, setFiles] = React.useState<PromptAttachment[]>([{ id: "a", name: "invoice-batch-nov.pdf", size: 482_000 }])
  const [model, setModel] = React.useState<Key | null>("atlas-2-flash")
  const [sent, setSent] = React.useState<Sent[]>([])
  const [generating, setGenerating] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  const changeFiles = (next: PromptAttachment[]) => {
    const removed = files.find((f) => !next.some((n) => n.id === f.id))
    setFiles(next)
    if (removed) toast(\`Removed \${removed.name}\`, { action: { label: "Undo", onAction: () => setFiles((cur) => [...cur, removed]) } })
  }

  const submit = (m: PromptSubmit) => {
    const name = MODELS.find((x) => x.id === model)?.name ?? "model"
    setSent((s) => [...s.slice(-1), { ...m, id: Date.now(), model: name }])
    setFiles([])
    setGenerating(true)
    timer.current = setTimeout(() => setGenerating(false), 4000)
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3 pt-48">
      <div className="flex flex-col items-end gap-2" aria-live="polite">
        {sent.length === 0 ? (
          <p className="w-full text-center text-sm text-muted-foreground">Type <kbd className="rounded border bg-muted px-1 font-mono text-xs">/</kbd> for commands or <kbd className="rounded border bg-muted px-1 font-mono text-xs">@</kbd> to mention a file, then press Enter.</p>
        ) : (
          sent.map((m) => (
            <div key={m.id} className="flex max-w-md animate-slide-in-bottom flex-col items-end gap-1.5">
              {m.attachments.length ? <div className="flex flex-wrap justify-end gap-1.5">{m.attachments.map((a) => <AttachmentChip key={a.id} attachment={a} />)}</div> : null}
              <div className="whitespace-pre-wrap rounded-2xl rounded-br-md bg-muted px-3.5 py-2 text-sm">
                {m.command ? <span className="mr-1.5 font-mono text-[13px] font-medium text-primary">/{m.command.id}</span> : null}
                {m.text || <span className="text-muted-foreground">(attachments only)</span>}
              </div>
              <span className="text-[11px] text-muted-foreground">Sent to {m.model}</span>
            </div>
          ))
        )}
      </div>
      <PromptInput
        placeholder="Ask about your invoices, files or team…"
        commands={COMMANDS}
        mentions={MENTIONS}
        attachments={files}
        onAttachmentsChange={changeFiles}
        onSubmit={submit}
        isGenerating={generating}
        onStop={() => { clearTimeout(timer.current); setGenerating(false); toast("Stopped", { description: "The reply was cut short. You can edit and resend." }) }}
        model={<ModelPicker models={MODELS} selectedKey={model} onSelectionChange={setModel} />}
      />
      <Toaster />
    </div>
  )
}
`;export{e as default};