// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import { AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Copy, Download, Minus, Plus, Share2, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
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
  return (
    <div className="flex flex-wrap items-center justify-center gap-10">
      <div className="flex flex-col items-start gap-5">
        <ButtonGroup aria-label="File actions">
          <Button variant="outline"><Copy /> Duplicate</Button>
          <Button variant="outline"><Share2 /> Share</Button>
          <Button variant="outline" aria-label="Delete" size="icon"><Trash2 /></Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Pagination">
          <Button variant="outline" size="sm" aria-label="Previous page"><ChevronLeft /></Button>
          <ButtonGroupText className="h-8 bg-background px-3 text-xs tabular-nums text-foreground">Page 3 of 12</ButtonGroupText>
          <Button variant="outline" size="sm" aria-label="Next page"><ChevronRight /></Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Export">
          <Button><Download /> Export CSV</Button>
          <ButtonGroupSeparator />
          <Button>Export PDF</Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Text alignment">
          <Button variant="outline" size="icon-sm" aria-label="Align left"><AlignLeft /></Button>
          <Button variant="outline" size="icon-sm" aria-label="Align center"><AlignCenter /></Button>
          <Button variant="outline" size="icon-sm" aria-label="Align right"><AlignRight /></Button>
        </ButtonGroup>
      </div>
      <div className="flex items-start gap-5">
        <ButtonGroup orientation="vertical" aria-label="Zoom">
          <Button variant="outline" size="icon" aria-label="Zoom in"><Plus /></Button>
          <Button variant="outline" size="icon" aria-label="Zoom out"><Minus /></Button>
        </ButtonGroup>
        <ButtonGroup orientation="vertical" aria-label="Reorder">
          <Button variant="outline" className="justify-start"><ArrowUp /> Move up</Button>
          <Button variant="outline" className="justify-start"><ArrowDown /> Move down</Button>
          <Button variant="outline" className="justify-start text-destructive"><Trash2 /> Remove</Button>
        </ButtonGroup>
      </div>
    </div>
  )
}
