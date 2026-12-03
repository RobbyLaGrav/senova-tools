var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { FileSignature } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { SignaturePad } from "@/components/ui/signature-pad"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Signature Pad",
  description: "Draw a signature with mouse, touch or stylus (pressure aware), undo or clear, or type it instead; exports a PNG data URL.",
  category: "Inputs",
  tags: ["signature", "sign", "canvas", "draw", "contract", "e-sign"],
  agent: "Use for e-sign flows, delivery confirmations and consent forms. onChange(dataUrl | null) gives a PNG; store it with the document. Props: height, penWidth, allowTyped (accessible alternative, default on), isDisabled, label.",
} satisfies Meta

export default function Example() {
  const [sig, setSig] = useState<string | null>(null)
  return (
    <div className="w-full max-w-lg rounded-2xl border bg-card p-5 shadow-sm">
      <div className="mb-4 flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><FileSignature className="size-4" /></span>
        <div>
          <p className="font-semibold tracking-tight">Halcyon Studio · Services agreement</p>
          <p className="text-sm text-muted-foreground">By signing you agree to the terms for the Q1 2027 engagement.</p>
        </div>
      </div>
      <SignaturePad onChange={setSig} />
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">{sig ? \`Captured \${Math.round(sig.length / 1024)} KB PNG\` : "Not signed yet"}</p>
        <Button size="sm" isDisabled={!sig}>Sign and continue</Button>
      </div>
    </div>
  )
}
`;export{e as default};