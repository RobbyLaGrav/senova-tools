var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Clock, Download, Folder, FolderOpen, HardDrive, LayoutGrid, List, MoreHorizontal, Share2, Star, Trash2, Upload, Users, X } from "@/components/ui/icons"
import { Tree, TreeItem } from "@/components/ui/tree"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { AlertDialog } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { FileIcon, formatBytes } from "@/components/ui/file-item"
import { SearchField } from "@/components/ui/search-field"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { AvatarGroup } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "File manager: tree, grid or list, preview",
  description: "A cloud drive: folder tree with storage meter, breadcrumbs, grid and list views with file-type thumbnails, upload with progress, search and a preview pane with details and sharing.",
  category: "Productivity",
  tags: ["file manager", "drive", "files", "folders", "upload", "dropbox", "storage", "preview"],
  agent: "Use as a files/drive page. Replace FILES with your storage listing; uploads go through FileTrigger, send them to your storage API. Select a file to see the preview pane.",
  height: 820,
} satisfies Meta

interface F { id: string; name: string; size: number; modified: string; owner: string; kind: "folder" | "file"; thumb?: string; shared?: string[]; folder?: string; starred?: boolean; trashed?: boolean; opens?: string }

const PATHS: Record<string, { id: string; label: string }[]> = {
  drive: [{ id: "drive", label: "My Drive" }],
  company: [{ id: "drive", label: "My Drive" }, { id: "company", label: "Company" }],
  marketing: [{ id: "drive", label: "My Drive" }, { id: "company", label: "Company" }, { id: "marketing", label: "Marketing" }],
  finance: [{ id: "drive", label: "My Drive" }, { id: "company", label: "Company" }, { id: "finance", label: "Finance" }],
  personal: [{ id: "drive", label: "My Drive" }, { id: "personal", label: "Personal" }],
}
const SUBFOLDERS: F[] = [
  { id: "d-company", name: "Company", size: 0, modified: "Nov 2", owner: "You", kind: "folder", folder: "drive", opens: "company" },
  { id: "d-personal", name: "Personal", size: 0, modified: "Oct 14", owner: "You", kind: "folder", folder: "drive", opens: "personal" },
  { id: "d-marketing", name: "Marketing", size: 0, modified: "Nov 24", owner: "You", kind: "folder", folder: "company", opens: "marketing" },
  { id: "d-finance", name: "Finance", size: 0, modified: "Nov 26", owner: "Kai", kind: "folder", folder: "company", opens: "finance" },
]
const SECTIONS = [{ id: "recent", i: Clock, l: "Recent" }, { id: "starred", i: Star, l: "Starred" }, { id: "shared", i: Users, l: "Shared with me" }, { id: "trash", i: Trash2, l: "Trash" }] as const

const FILES: F[] = [
  { id: "f1", name: "Brand assets", size: 0, modified: "Nov 24", owner: "Maya", kind: "folder", shared: ["Maya Chen", "Lily Chen"] },
  { id: "f2", name: "Research", size: 0, modified: "Nov 20", owner: "You", kind: "folder" },
  { id: "f3", name: "launch-hero.png", size: 2_480_000, modified: "Today", owner: "Lily", kind: "file", thumb: "from-orange-300 via-rose-400 to-fuchsia-500", shared: ["Lily Chen", "Jonas Weber", "Ana Lima"] },
  { id: "f4", name: "Q4 board deck.pdf", size: 8_920_000, modified: "Yesterday", owner: "You", kind: "file", starred: true },
  { id: "f5", name: "Pricing model 2027.xlsx", size: 412_000, modified: "Nov 26", owner: "Kai", kind: "file", folder: "finance", shared: ["Kai Brennan"] },
  { id: "f6", name: "product-tour.mp4", size: 48_200_000, modified: "Nov 22", owner: "You", kind: "file", thumb: "from-sky-400 to-indigo-600" },
  { id: "f7", name: "Customer interviews.docx", size: 96_000, modified: "Nov 18", owner: "Ana", kind: "file" },
  { id: "f8", name: "icons.zip", size: 3_100_000, modified: "Nov 12", owner: "Lily", kind: "file" },
  { id: "f9", name: "app-screens.fig", size: 22_700_000, modified: "Nov 10", owner: "Lily", kind: "file", thumb: "from-emerald-300 to-teal-600" },
]

export default function ProdFileManager() {
  const [files, setFiles] = React.useState<F[]>([...FILES.map((f) => ({ folder: "marketing", ...f })), ...SUBFOLDERS])
  const [section, setSection] = React.useState<string>("folder")
  const [folder, setFolder] = React.useState("marketing")
  const [confirm, setConfirm] = React.useState<F | null>(null)
  const fileInput = React.useRef<HTMLInputElement>(null)
  const openFolder = (id: string) => { setFolder(id); setSection("folder"); setSel(null) }
  const patch = (id: string, p: Partial<F>) => setFiles((fs) => fs.map((x) => (x.id === id ? { ...x, ...p } : x)))
  const inSection = (f: F) => section === "trash" ? !!f.trashed : !f.trashed && (
    section === "folder" ? f.folder === folder
    : section === "recent" ? f.kind === "file" && /Today|Yesterday|Just now|Nov 2[4-9]/.test(f.modified)
    : section === "starred" ? !!f.starred
    : !!f.shared && f.owner !== "You")
  const addFolder = () => {
    const id = \`nf-\${Date.now()}\`
    setFiles((fs) => [{ id, name: "Untitled folder", size: 0, modified: "Just now", owner: "You", kind: "folder", folder: section === "folder" ? folder : "drive" }, ...fs])
    if (section !== "folder") openFolder("drive")
    setSel(id)
    toast.success("Folder created")
  }
  const [view, setView] = React.useState("grid")
  const [sel, setSel] = React.useState<string | null>("f3")
  const [q, setQ] = React.useState("")
  const [uploads, setUploads] = React.useState<{ name: string; p: number }[]>([])
  const list = files.filter((f) => inSection(f) && f.name.toLowerCase().includes(q.toLowerCase()))
  const picked = files.find((f) => f.id === sel)

  React.useEffect(() => {
    if (!uploads.length) return
    const t = setInterval(() => setUploads((u) => {
      const next = u.map((x) => ({ ...x, p: Math.min(100, x.p + 12) }))
      const done = next.filter((x) => x.p >= 100)
      if (done.length) setFiles((fs) => [...done.map((d) => ({ id: d.name + Date.now(), name: d.name, size: 1_200_000, modified: "Just now", owner: "You", kind: "file" as const, folder })), ...fs])
      return next.filter((x) => x.p < 100)
    }), 250)
    return () => clearInterval(t)
  }, [uploads.length])

  const Thumb = ({ f, big }: { f: F; big?: boolean }) => f.kind === "folder" ? (
    <span className={cn("flex items-center justify-center rounded-xl bg-primary/10 text-primary", big ? "aspect-[4/3] w-full" : "size-9")}><Folder className={cn(big ? "size-12" : "size-5", "fill-current/20")} /></span>
  ) : f.thumb ? (
    <span className={cn("block rounded-xl bg-gradient-to-br", f.thumb, big ? "aspect-[4/3] w-full" : "size-9")} />
  ) : big ? <span className="flex aspect-[4/3] w-full items-center justify-center rounded-xl bg-muted"><FileIcon name={f.name} size="lg" /></span> : <FileIcon name={f.name} />

  return (
    <div className="flex h-[820px] bg-background">
      <aside className="hidden w-60 shrink-0 flex-col border-r bg-muted/30 p-3 lg:flex">
        <div className="mb-3 flex items-center gap-2 px-2 py-1 font-semibold tracking-tight"><HardDrive className="size-5 text-primary" />Vault Drive</div>
<MenuTrigger>
          <Button className="mb-3 w-full"><Upload /> Upload</Button>
          <MenuPopover placement="bottom start" className="w-56">
            <Menu aria-label="Upload or create" onAction={(k) => (k === "files" ? fileInput.current?.click() : addFolder())}>
              <MenuItem id="files" icon={<Upload className="size-4" />}>Upload files</MenuItem>
              <MenuItem id="folder" icon={<Folder className="size-4" />}>New folder</MenuItem>
            </Menu>
          </MenuPopover>
        </MenuTrigger>
        <input ref={fileInput} type="file" multiple hidden onChange={(e) => { const l = e.target.files; if (l?.length) setUploads((u) => [...u, ...Array.from(l).map((x) => ({ name: x.name, p: 4 }))]); e.target.value = "" }} />
        <div className="grid gap-0.5">
          {SECTIONS.map((x) => <Button key={x.l} variant="ghost" size="sm" aria-current={section === x.id ? "page" : undefined} onPress={() => { setSection(x.id); setSel(null) }} className={cn("justify-start gap-2.5 font-normal text-muted-foreground", section === x.id && "bg-accent font-medium text-foreground")}><x.i />{x.l}</Button>)}
        </div>
        <p className="mt-5 px-2 text-xs font-medium text-muted-foreground">Folders</p>
        <Tree aria-label="Folders" selectionMode="single" selectedKeys={section === "folder" ? [folder] : []} onSelectionChange={(k) => { const v = [...k][0]; if (v) openFolder(String(v)) }} defaultExpandedKeys={["drive", "company"]} className="mt-1 flex-1">
          <TreeItem id="drive" title="My Drive" icon={({ isExpanded }) => (isExpanded ? <FolderOpen className="size-4" /> : <Folder className="size-4" />)}>
            <TreeItem id="company" title="Company" icon={({ isExpanded }) => (isExpanded ? <FolderOpen className="size-4" /> : <Folder className="size-4" />)}>
              <TreeItem id="marketing" title="Marketing" icon={<Folder className="size-4" />} />
              <TreeItem id="finance" title="Finance" icon={<Folder className="size-4" />} />
            </TreeItem>
            <TreeItem id="personal" title="Personal" icon={<Folder className="size-4" />} />
          </TreeItem>
        </Tree>
        <div className="rounded-xl border bg-background p-3">
          <Progress label="Storage" value={68} size="sm" description="68 GB of 100 GB" />
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
          {section === "folder" ? <Breadcrumbs className="min-w-0 flex-1" onAction={(k) => openFolder(String(k))} items={PATHS[folder]!.map((p, i, all) => (i < all.length - 1 ? { ...p, href: "#" } : p))} /> : <h1 className="min-w-0 flex-1 text-sm font-medium">{SECTIONS.find((x) => x.id === section)?.l}</h1>}
          <SearchField aria-label="Search files" placeholder="Search files" size="sm" value={q} onChange={setQ} className="w-full sm:w-56" />
          <SegmentedControl aria-label="View" size="sm" value={view} onChange={setView}>
            <SegmentedControlItem value="grid" icon={<LayoutGrid />} aria-label="Grid" />
            <SegmentedControlItem value="list" icon={<List />} aria-label="List" />
          </SegmentedControl>
          <Button size="sm" variant="outline" className="lg:hidden" onPress={() => fileInput.current?.click()}><Upload /> Upload</Button>
        </header>
        {uploads.length ? (
          <div className="grid gap-2 border-b bg-muted/40 px-4 py-2">
            {uploads.map((u) => <div key={u.name} className="flex items-center gap-3 text-xs"><Upload className="size-3.5 text-primary" /><span className="w-40 truncate">{u.name}</span><Progress aria-label={\`Uploading \${u.name}\`} value={u.p} size="xs" className="flex-1" /><span className="w-8 tabular-nums">{u.p}%</span></div>)}
          </div>
        ) : null}
        <div className="flex min-h-0 flex-1">
          <div className="min-w-0 flex-1 overflow-y-auto p-4">
            {list.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 py-16 text-center text-sm text-muted-foreground">
                {section === "trash" ? <Trash2 className="size-6" /> : <FolderOpen className="size-6" />}
                <p className="font-medium text-foreground">{q ? \`No files match “\${q}”\` : section === "trash" ? "Trash is empty" : section === "folder" ? "This folder is empty" : "Nothing here yet"}</p>
                <p>{section === "folder" ? "Upload files or create a folder to get started." : section === "starred" ? "Star files to find them quickly." : "Files will show up here."}</p>
              </div>
            ) : view === "grid" ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {list.map((f) => (
                  <button key={f.id} type="button" onClick={() => setSel(f.id)} onDoubleClick={() => { if (f.opens) openFolder(f.opens) }} className={cn("group rounded-2xl border p-2 text-left outline-none transition-all hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring", sel === f.id && "border-primary/50 bg-primary/5 ring-1 ring-primary/30")}>
                    <Thumb f={f} big />
                    <p className="mt-2 truncate px-1 text-sm font-medium">{f.name}</p>
                    <p className="px-1 text-xs text-muted-foreground">{f.kind === "folder" ? "Folder" : formatBytes(f.size)} · {f.modified}</p>
                  </button>
                ))}
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted-foreground"><tr><th className="pb-2 font-medium">Name</th><th className="hidden pb-2 font-medium sm:table-cell">Owner</th><th className="hidden pb-2 font-medium md:table-cell">Modified</th><th className="pb-2 text-right font-medium">Size</th></tr></thead>
                <tbody>
                  {list.map((f) => (
                    <tr key={f.id} onClick={() => setSel(f.id)} onDoubleClick={() => { if (f.opens) openFolder(f.opens) }} className={cn("cursor-default border-t hover:bg-accent/40", sel === f.id && "bg-primary/5")}>
                      <td className="py-2"><span className="flex items-center gap-3"><Thumb f={f} /><span className="truncate font-medium">{f.name}</span></span></td>
                      <td className="hidden text-muted-foreground sm:table-cell">{f.owner}</td>
                      <td className="hidden text-muted-foreground md:table-cell">{f.modified}</td>
                      <td className="text-right tabular-nums text-muted-foreground">{f.kind === "folder" ? "—" : formatBytes(f.size)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          {picked ? (
            <aside aria-label="Preview" className="hidden w-72 shrink-0 flex-col overflow-y-auto border-l p-4 md:flex">
              <div className="flex items-center justify-between"><p className="text-sm font-semibold">Details</p><Button size="icon-xs" variant="ghost" aria-label="Close preview" onPress={() => setSel(null)}><X /></Button></div>
              <div className="mt-4"><Thumb f={picked} big /></div>
              <p className="mt-4 break-words font-medium">{picked.name}</p>
              <dl className="mt-4 grid gap-2 text-sm">
                {[["Type", picked.kind === "folder" ? "Folder" : picked.name.split(".").pop()!.toUpperCase()], ["Size", picked.kind === "folder" ? "—" : formatBytes(picked.size)], ["Owner", picked.owner], ["Modified", picked.modified]].map(([k, v]) => <div key={k} className="flex justify-between gap-2"><dt className="text-muted-foreground">{k}</dt><dd>{v}</dd></div>)}
              </dl>
              <div className="mt-5 border-t pt-4">
                <p className="text-xs font-medium text-muted-foreground">Shared with</p>
                {picked.shared ? <AvatarGroup people={picked.shared.map((name) => ({ name }))} size="sm" className="mt-2" /> : <p className="mt-2 text-sm text-muted-foreground">Only you</p>}
              </div>
              <div className="mt-auto grid gap-2 pt-6">
                {picked.trashed ? (
                  <Button size="sm" onPress={() => { patch(picked.id, { trashed: false }); setSel(null); toast.success(\`Restored \${picked.name}\`) }}>Restore</Button>
                ) : (
                  <Button size="sm" onPress={() => { void navigator.clipboard?.writeText(\`https://vault.drive/s/\${picked.id}\`).catch(() => {}); toast.success("Share link copied", { description: \`Anyone at your company with the link can view \${picked.name}.\` }) }}><Share2 /> Share</Button>
                )}
                <div className="grid grid-cols-3 gap-2">
                  <Button size="sm" variant="outline" aria-label="Download" onPress={() => toast.success(\`Downloading \${picked.name}\`, { description: picked.kind === "folder" ? "Zipping the folder…" : formatBytes(picked.size) })}><Download /></Button>
                  <Button size="sm" variant="outline" aria-label={picked.starred ? "Unstar" : "Star"} aria-pressed={!!picked.starred} onPress={() => patch(picked.id, { starred: !picked.starred })}><Star className={cn(picked.starred && "fill-current text-warning")} /></Button>
                  <Button size="sm" variant="outline" aria-label={picked.trashed ? "Delete forever" : "Delete"} onPress={() => setConfirm(picked)}><Trash2 /></Button>
                </div>
              </div>
            </aside>
          ) : null}
        </div>
      </main>
      <AlertDialog
        isOpen={!!confirm}
        onOpenChange={(o) => { if (!o) setConfirm(null) }}
        title={confirm?.trashed ? \`Delete “\${confirm?.name}” forever?\` : \`Move “\${confirm?.name}” to Trash?\`}
        description={confirm?.trashed ? "This can't be undone. Anyone it was shared with loses access." : "You can restore it from Trash for 30 days."}
        confirmLabel={confirm?.trashed ? "Delete forever" : "Move to Trash"}
        onConfirm={() => {
          if (!confirm) return
          if (confirm.trashed) setFiles((fs) => fs.filter((x) => x.id !== confirm.id))
          else patch(confirm.id, { trashed: true })
          toast(confirm.trashed ? \`Deleted \${confirm.name}\` : \`Moved \${confirm.name} to Trash\`)
          setSel(null)
        }}
      />
      <Toaster />
    </div>
  )
}
`;export{e as default};