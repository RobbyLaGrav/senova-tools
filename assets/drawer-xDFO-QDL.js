var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Minus, Plus } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Drawer",
  description: "Mobile bottom sheet with a drag handle: drag or flick down to dismiss, release early to spring back.",
  category: "Overlays",
  tags: ["bottom sheet", "mobile", "swipe", "drag", "sheet"],
  agent: "Use on touch-first screens for short tasks and pickers. Wrap a Button and <DrawerContent> in <Drawer>; children may be ({ close }) => ... . Compose DrawerHeader/Title/Description, DrawerBody, DrawerFooter. closeThreshold sets how far a drag must go. Desktop side panels: Sheet.",
} satisfies Meta

export default function Example() {
  const [goal, setGoal] = React.useState(8)
  const [saved, setSaved] = React.useState(8)
  return (
    <div className="flex flex-col items-center gap-3">
      <Drawer>
        <Button variant="outline">Set daily goal</Button>
        <DrawerContent>
          {({ close }) => (
            <>
              <DrawerHeader>
                <DrawerTitle>Daily reading goal</DrawerTitle>
                <DrawerDescription>Drag the handle down to dismiss.</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <div className="flex items-center justify-center gap-6 py-6">
                  <Button variant="outline" size="icon-lg" className="rounded-full" aria-label="Fewer pages" onPress={() => setGoal((g) => Math.max(1, g - 1))} isDisabled={goal <= 1}>
                    <Minus />
                  </Button>
                  <div className="w-28 text-center">
                    <p className="font-display text-6xl tabular-nums tracking-tight" aria-live="polite">{goal}</p>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground">pages / day</p>
                  </div>
                  <Button variant="outline" size="icon-lg" className="rounded-full" aria-label="More pages" onPress={() => setGoal((g) => Math.min(60, g + 1))}>
                    <Plus />
                  </Button>
                </div>
                <div className="flex h-16 items-end justify-center gap-1.5" aria-hidden>
                  {[5, 9, 7, 12, 8, 4, 10, 11, 6, 9, 13, 8].map((v, i) => (
                    <span key={i} className={v >= goal ? "w-4 rounded-t bg-primary" : "w-4 rounded-t bg-muted"} style={{ height: \`\${v * 4.5}px\` }} />
                  ))}
                </div>
              </DrawerBody>
              <DrawerFooter>
                <Button size="lg" onPress={() => { setSaved(goal); close() }}>Save goal</Button>
                <Button size="lg" variant="ghost" onPress={close}>Cancel</Button>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
      <p className="text-sm text-muted-foreground">Current goal: <span className="font-medium tabular-nums text-foreground">{saved} pages</span></p>
    </div>
  )
}
`;export{e as default};