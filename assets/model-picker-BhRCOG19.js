var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import type { Key } from "react-aria-components"
import { ModelPicker, formatContext, type ModelOption } from "@/components/ui/model-picker"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Model Picker",
  description: "Choose a model grouped by provider, with speed, quality and cost bars and the context size on every row; a compact chip for composers or a full field.",
  category: "AI",
  tags: ["llm", "model select", "provider", "context window", "select", "dropdown"],
  agent: "Use wherever users pick which model runs. Pass \`models\` (id, name, provider, speed/quality 1-5, cost 1-4, context tokens, optional tags) and control with selectedKey/onSelectionChange. variant=\\"chip\\" in a PromptInput toolbar, \\"field\\" in settings forms. Use your own model names.",
} satisfies Meta

const MODELS: ModelOption[] = [
  { id: "atlas-2-pro", name: "Atlas 2 Pro", provider: "Senova", description: "Best for long documents and careful analysis", speed: 3, quality: 5, cost: 3, context: 1_000_000, tags: ["Reasoning"] },
  { id: "atlas-2-flash", name: "Atlas 2 Flash", provider: "Senova", description: "Fast everyday answers and drafting", speed: 5, quality: 3, cost: 1, context: 256_000, tags: ["New"] },
  { id: "nimbus-4", name: "Nimbus 4", provider: "Northwind Labs", description: "Strong at code and structured output", speed: 3, quality: 4, cost: 3, context: 200_000, tags: ["Vision"] },
  { id: "nimbus-4-mini", name: "Nimbus 4 Mini", provider: "Northwind Labs", description: "Cheap classification and extraction", speed: 5, quality: 2, cost: 1, context: 128_000 },
  { id: "quill-70b", name: "Quill 70B", provider: "Open weights", description: "Self-hosted, data never leaves your cloud", speed: 2, quality: 4, cost: 2, context: 128_000 },
  { id: "quill-8b", name: "Quill 8B", provider: "Open weights", description: "Runs on a laptop GPU", speed: 4, quality: 2, cost: 1, context: 32_000, isDisabled: true, tags: ["Offline"] },
]

export default function Example() {
  const [chat, setChat] = React.useState<Key | null>("atlas-2-flash")
  const [batch, setBatch] = React.useState<Key | null>("nimbus-4")
  const current = MODELS.find((m) => m.id === batch)
  return (
    <div className="grid w-full max-w-3xl items-end gap-6 @2xl:grid-cols-[1fr_1.25fr]">
      <div className="flex flex-col justify-end gap-2 @2xl:min-h-72">
        <p className="px-1 text-xs font-medium text-muted-foreground">Chip in a composer, opens upward</p>
        <div className="rounded-2xl border bg-card p-2 shadow-sm">
          <p className="px-2 pb-6 pt-1 text-sm text-muted-foreground">Summarise this week's support tickets…</p>
          <ModelPicker models={MODELS} selectedKey={chat} onSelectionChange={setChat} />
        </div>
      </div>
      <div className="flex flex-col gap-2">
      <p className="px-1 text-xs font-medium text-muted-foreground">Form field for a saved setting</p>
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-xs">
        <ModelPicker variant="field" label="Model for nightly report" models={MODELS} selectedKey={batch} onSelectionChange={setBatch} />
        {current ? (
          <div className="flex flex-col gap-2 rounded-xl bg-muted/50 p-3 text-sm">
            <p className="font-medium">{current.name}</p>
            <p className="text-muted-foreground">{current.description}. Reads up to {formatContext(current.context)} tokens, about {Math.round(current.context / 650)} pages.</p>
          </div>
        ) : null}
      </div>
      </div>
    </div>
  )
}
`;export{e as default};