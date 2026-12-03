var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import type { Selection } from "react-aria-components"
import { FileCode as FileCode2, FileJson, FileText, Folder, FolderOpen, Image as ImageIcon, Settings2 } from "@/components/ui/icons"
import { Tree, TreeItem } from "@/components/ui/tree"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Tree",
  description: "Accessible tree view for file explorers and nested navigation: expand/collapse, guides, icons, selection and full keyboard support.",
  category: "Navigation",
  tags: ["tree", "file explorer", "hierarchy", "nested", "folders", "treeview"],
  agent: "Use for hierarchical data users browse (files, folders, org charts, nested categories). <Tree aria-label selectionMode defaultExpandedKeys> with nested <TreeItem id title icon meta>. icon can be a function of { isExpanded } for open/closed folders. For flat site navigation use Sidebar instead.",
} satisfies Meta

const folder = ({ isExpanded }: { isExpanded: boolean }) => (isExpanded ? <FolderOpen className="text-primary!" /> : <Folder />)

export default function Example() {
  const [selected, setSelected] = React.useState<Selection>(new Set(["button"]))
  const current = selected === "all" ? "all" : [...selected][0]
  return (
    <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-xl border bg-card shadow-xs @md:flex-row">
      <div className="shrink-0 border-b bg-muted/30 @md:w-72 @md:border-b-0 @md:border-r">
        <div className="flex items-center justify-between border-b px-3 py-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Explorer <span className="normal-case tracking-normal">senova-ui</span>
        </div>
        <Tree
          aria-label="Project files"
          selectionMode="single"
          selectedKeys={selected}
          onSelectionChange={setSelected}
          defaultExpandedKeys={["src", "components"]}
          className="h-80"
        >
          <TreeItem id="src" title="src" icon={folder}>
            <TreeItem id="components" title="components" icon={folder} meta="4">
              <TreeItem id="button" title="button.tsx" icon={<FileCode2 />} meta="M" />
              <TreeItem id="sidebar" title="sidebar.tsx" icon={<FileCode2 />} meta="A" />
              <TreeItem id="tabs" title="tabs.tsx" icon={<FileCode2 />} />
              <TreeItem id="tree" title="tree.tsx" icon={<FileCode2 />} />
            </TreeItem>
            <TreeItem id="hooks" title="hooks" icon={folder}>
              <TreeItem id="use-media" title="use-media-query.ts" icon={<FileCode2 />} />
              <TreeItem id="use-debounce" title="use-debounce.ts" icon={<FileCode2 />} />
            </TreeItem>
            <TreeItem id="styles" title="styles" icon={folder}>
              <TreeItem id="theme" title="theme.css" icon={<FileText />} />
            </TreeItem>
          </TreeItem>
          <TreeItem id="public" title="public" icon={folder}>
            <TreeItem id="og" title="og-image.png" icon={<ImageIcon />} />
          </TreeItem>
          <TreeItem id="pkg" title="package.json" icon={<FileJson />} />
          <TreeItem id="tsconfig" title="tsconfig.json" icon={<Settings2 />} />
        </Tree>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-5">
        <div className="text-xs text-muted-foreground">Selected</div>
        <div className="font-mono text-sm">{current ?? "—"}</div>
        <p className="mt-2 text-sm text-muted-foreground">Use ↑ ↓ to move, → to expand, ← to collapse, Enter or Space to select. Type to jump to a file.</p>
      </div>
    </div>
  )
}
`;export{e as default};