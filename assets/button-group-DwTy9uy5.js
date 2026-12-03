var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Copy, Download, Minus, Plus, Share2, Trash2 } from "@/components/ui/icons"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { Toaster, toast } from "@/components/ui/toast"
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@/components/ui/button-group"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Button Group",
  description: "Attach related buttons into one control, horizontally or vertically, with text segments and separators.",
  category: "Actions",
  tags: ["group", "segmented", "toolbar", "attached", "pagination"],
  agent: "Wrap Buttons (usually variant='outline') in ButtonGroup to join them; orientation='vertical' stacks them. ButtonGroupText adds a static label segment; ButtonGroupSeparator divides solid buttons. For one-of-many selection use ToggleGroup or SegmentedControl instead.",
} satisfies Meta

export default function Example() {
  const [page, setPage] = React.useState(3)
  const [align, setAlign] = React.useState<"left" | "center" | "right" | null>(null)
  const [zoom, setZoom] = React.useState(100)
  const zoomBy = (d: number) => {
    const next = Math.min(200, Math.max(50, zoom + d))
    setZoom(next)
    toast(\`Zoom \${next}%\`)
  }
  const alignBtn = (id: "left" | "center" | "right") => ({
    variant: (align === id ? "secondary" : "outline") as "secondary" | "outline",
    "aria-pressed": align === id,
    onPress: () => setAlign(id),
  })
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <div className="flex flex-col items-start gap-5">
        <ButtonGroup aria-label="File actions">
          <Button variant="outline" onPress={() => toast.success("Duplicated", { description: "“Q4 report (copy)” was added to Drafts." })}><Copy /> Duplicate</Button>
          <Button variant="outline" onPress={() => { void navigator.clipboard?.writeText("https://lumen.app/s/q4-report").catch(() => {}); toast.success("Share link copied", { description: "lumen.app/s/q4-report" }) }}><Share2 /> Share</Button>
          <ConfirmPopover title="Delete “Q4 report”?" description="It moves to Trash for 30 days." confirmLabel="Delete" onConfirm={() => { toast.success("Moved to Trash", { description: "“Q4 report” can be restored for 30 days." }) }}>
            <Button variant="outline" aria-label="Delete" size="icon"><Trash2 /></Button>
          </ConfirmPopover>
        </ButtonGroup>
        <ButtonGroup aria-label="Pagination">
          <Button variant="outline" size="sm" aria-label="Previous page" isDisabled={page <= 1} onPress={() => setPage((p) => p - 1)}><ChevronLeft /></Button>
          <ButtonGroupText className="h-8 bg-background px-3 text-xs tabular-nums text-foreground">Page {page} of 12</ButtonGroupText>
          <Button variant="outline" size="sm" aria-label="Next page" isDisabled={page >= 12} onPress={() => setPage((p) => p + 1)}><ChevronRight /></Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Export">
          <Button onPress={() => toast.success("Exported q4-report.csv", { description: "1,248 rows · 84 KB" })}><Download /> Export CSV</Button>
          <ButtonGroupSeparator />
          <Button onPress={() => toast.success("Exported q4-report.pdf", { description: "6 pages · 1.2 MB" })}>Export PDF</Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Text alignment">
          <Button size="icon-sm" aria-label="Align left" {...alignBtn("left")}><AlignLeft /></Button>
          <Button size="icon-sm" aria-label="Align center" {...alignBtn("center")}><AlignCenter /></Button>
          <Button size="icon-sm" aria-label="Align right" {...alignBtn("right")}><AlignRight /></Button>
        </ButtonGroup>
      </div>
      <div className="flex items-start gap-5">
        <ButtonGroup orientation="vertical" aria-label="Zoom">
          <Button variant="outline" size="icon" aria-label="Zoom in" isDisabled={zoom >= 200} onPress={() => zoomBy(10)}><Plus /></Button>
          <Button variant="outline" size="icon" aria-label="Zoom out" isDisabled={zoom <= 50} onPress={() => zoomBy(-10)}><Minus /></Button>
        </ButtonGroup>
        <ButtonGroup orientation="vertical" aria-label="Reorder">
          <Button variant="outline" className="justify-start" onPress={() => toast("Moved up", { description: "“Kickoff call” is now step 1." })}><ArrowUp /> Move up</Button>
          <Button variant="outline" className="justify-start" onPress={() => toast("Moved down", { description: "“Kickoff call” is now step 3." })}><ArrowDown /> Move down</Button>
          <ConfirmPopover title="Remove “Kickoff call”?" description="The step is removed from this template." confirmLabel="Remove" onConfirm={() => { toast.success("Step removed", { description: "“Kickoff call” was removed." }) }}>
            <Button variant="outline" className="justify-start text-destructive"><Trash2 /> Remove</Button>
          </ConfirmPopover>
        </ButtonGroup>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};