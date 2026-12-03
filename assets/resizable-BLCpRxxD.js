var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { FileCode as FileCode2, Folder, Terminal } from "@/components/ui/icons"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Resizable",
  description: "Split panes resizable by drag or keyboard (accessible separator with arrows, Home/End, double-click reset), horizontal, vertical and nested, with min/max sizes.",
  category: "Layout",
  tags: ["resizable", "split pane", "panels", "splitter", "divider", "ide layout"],
  agent: "Use for IDE-like layouts, mail readers and editors with a preview. <ResizablePanelGroup direction onLayout> with alternating <ResizablePanel defaultSize minSize maxSize> and <ResizableHandle withHandle>. Sizes are percentages; persist with onLayout and restore via defaultSize. Give the group a height. For a fixed responsive list/detail use SplitView.",
} satisfies Meta

export default function Example() {
  const [layout, setLayout] = React.useState<number[]>([])
  return (
    <div className="flex w-full max-w-4xl flex-col gap-2">
      <div className="h-[340px] overflow-hidden rounded-xl border bg-card shadow-xs">
        <ResizablePanelGroup direction="horizontal" onLayout={setLayout}>
          <ResizablePanel defaultSize={24} minSize={15} maxSize={40} className="bg-muted/30">
            <div className="p-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Files</div>
            {["app", "components", "lib"].map((f) => <div key={f} className="flex min-w-0 items-center gap-2 px-3 py-1.5 text-sm"><Folder className="size-4 shrink-0 text-muted-foreground" /><span className="truncate">{f}</span></div>)}
            {["sidebar.tsx", "app-shell.tsx"].map((f, i) => <div key={f} className={\`mx-1.5 flex min-w-0 items-center gap-2 rounded-md px-1.5 py-1.5 text-sm \${i === 0 ? "bg-primary/10 font-medium" : ""}\`}><FileCode2 className="size-4 shrink-0 text-muted-foreground" /><span className="truncate">{f}</span></div>)}
          </ResizablePanel>
          <ResizableHandle withHandle aria-label="Resize file tree" />
          <ResizablePanel>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={68} minSize={30}>
                <pre className="h-full overflow-auto p-4 font-mono text-[12.5px] leading-6 text-muted-foreground">
                  <span className="text-primary">export function</span> <span className="text-foreground">Sidebar</span>({"{"} variant, collapsible {"}"}) {"{\\n"}
                  {"  "}<span className="text-primary">const</span> {"{"} state, isMobile {"}"} = useSidebar(){"\\n"}
                  {"  "}<span className="text-primary">if</span> (isMobile) <span className="text-primary">return</span> {"<Sheet />\\n"}
                  {"  "}<span className="text-primary">return</span> {"<aside data-state={state} />\\n"}
                  {"}"}
                </pre>
              </ResizablePanel>
              <ResizableHandle aria-label="Resize terminal" />
              <ResizablePanel minSize={15} className="bg-muted/30">
                <div className="flex items-center gap-2 border-b px-3 py-1.5 text-xs font-medium text-muted-foreground"><Terminal className="size-3.5" /> Terminal</div>
                <div className="p-3 font-mono text-xs leading-5 text-muted-foreground">
                  <div><span className="text-success">✓</span> typecheck passed in 2.1s</div>
                  <div><span className="text-success">✓</span> 33 components rendered cleanly</div>
                </div>
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
      <p className="text-center text-xs text-muted-foreground tabular-nums">
        Drag a divider, or focus it and use the arrow keys · Layout: {layout.map((n) => \`\${Math.round(n)}%\`).join(" / ") || "…"}
      </p>
    </div>
  )
}
`;export{e as default};