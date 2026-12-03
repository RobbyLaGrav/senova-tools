var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { AlertCircle, Check, Database, FileText, Globe, RefreshCw, Search, Trash2 } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { FileUpload } from "@/components/ui/file-upload"
import { FileIcon } from "@/components/ui/file-item"
import { Badge } from "@/components/ui/badge"
import { SearchField } from "@/components/ui/search-field"
import { Tabs, TabList, Tab, TabPanel } from "@/components/ui/tabs"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Knowledge base: upload, index and test retrieval",
  description: "RAG knowledge base manager: drop files to upload, watch indexing progress per source, connect apps, and test retrieval with ranked chunks and relevance scores.",
  category: "AI",
  tags: ["ai", "rag", "knowledge base", "embeddings", "indexing", "upload", "retrieval", "vector"],
  agent: "Use as the data page of a RAG product. Hook FileUpload onUpload to your ingest API, stream SOURCES status from your indexer, and call your retriever in the test search.",
  height: 840,
} satisfies Meta

interface Source { id: string; name: string; kind: "file" | "web" | "app"; size: string; chunks: number; status: "indexed" | "indexing" | "failed"; progress: number; updated: string }

const SOURCES: Source[] = [
  { id: "s1", name: "Employee Handbook 2026.pdf", kind: "file", size: "4.2 MB", chunks: 612, status: "indexed", progress: 100, updated: "2h ago" },
  { id: "s2", name: "help.atlas.dev (148 pages)", kind: "web", size: "—", chunks: 2140, status: "indexing", progress: 46, updated: "now" },
  { id: "s3", name: "Pricing & plans FAQ.docx", kind: "file", size: "220 KB", chunks: 38, status: "indexed", progress: 100, updated: "Yesterday" },
  { id: "s4", name: "Security whitepaper.pdf", kind: "file", size: "1.8 MB", chunks: 0, status: "failed", progress: 0, updated: "Yesterday" },
  { id: "s5", name: "Notion · Engineering wiki", kind: "app", size: "312 pages", chunks: 4820, status: "indexing", progress: 81, updated: "now" },
]
const CONNECTORS = [{ n: "Notion", c: "bg-foreground text-background", on: true }, { n: "Google Drive", c: "bg-chart-2 text-white", on: false }, { n: "Slack", c: "bg-chart-5 text-white", on: false }, { n: "Confluence", c: "bg-chart-3 text-white", on: false }]
const CHUNKS = [
  { src: "Employee Handbook 2026.pdf", page: "p. 14", score: 0.92, text: "Employees accrue 1.67 days of paid time off per month, up to 20 days per year. Unused PTO carries over up to 5 days into the next calendar year." },
  { src: "Notion · Engineering wiki", page: "On-call policy", score: 0.81, text: "Engineers on call receive one additional day of PTO for each week of on-call rotation, to be used within 60 days." },
  { src: "Pricing & plans FAQ.docx", page: "§3", score: 0.47, text: "Time-off tracking is included in the Business plan and above, with approvals routed to each team's manager." },
]

export default function AiKnowledgeBase() {
  const [sources, setSources] = React.useState(SOURCES)
  const [q, setQ] = React.useState("How much paid time off do employees get?")
  const [searched, setSearched] = React.useState(true)
  const [searching, setSearching] = React.useState(false)

  React.useEffect(() => {
    const t = setInterval(() => setSources((s) => s.map((x) => {
      if (x.status !== "indexing") return x
      const p = Math.min(100, x.progress + 3 + Math.random() * 6)
      return p >= 100 ? { ...x, progress: 100, status: "indexed", updated: "just now" } : { ...x, progress: p }
    })), 700)
    return () => clearInterval(t)
  }, [])

  const totalChunks = sources.reduce((n, s) => n + (s.status === "indexed" ? s.chunks : Math.round((s.chunks * s.progress) / 100)), 0)
  const run = () => { setSearching(true); setSearched(false); setTimeout(() => { setSearching(false); setSearched(true) }, 700) }

  return (
    <div className="min-h-[840px] bg-background px-4 py-6 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-from to-brand-to text-white shadow-sm"><Database className="size-5" /></span>
          <div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">Atlas · Support assistant</p><h1 className="text-xl font-semibold tracking-tight">Knowledge base</h1></div>
          <div className="flex gap-6 text-sm">
            <div><p className="text-xs text-muted-foreground">Sources</p><p className="font-semibold tabular-nums">{sources.length}</p></div>
            <div><p className="text-xs text-muted-foreground">Chunks</p><p className="font-semibold tabular-nums">{totalChunks.toLocaleString()}</p></div>
            <div className="hidden sm:block"><p className="text-xs text-muted-foreground">Embedding</p><p className="font-mono text-xs font-medium leading-5">atlas-embed-3</p></div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="grid min-w-0 grid-cols-1 content-start gap-6">
            <FileUpload accept={[".pdf", ".docx", ".md", ".txt", ".csv"]} maxSize={50 * 1024 * 1024} title="Drop documents to add them" hint="PDF, DOCX, Markdown, TXT or CSV up to 50 MB" />
            <section className="rounded-2xl border bg-card shadow-xs">
              <div className="flex items-center justify-between border-b px-4 py-3"><h2 className="text-sm font-semibold">Sources</h2><span className="text-xs text-muted-foreground">{sources.filter((s) => s.status === "indexing").length} indexing</span></div>
              <ul className="divide-y">
                {sources.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 px-4 py-3">
                    {s.kind === "file" ? <FileIcon name={s.name} /> : <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">{s.kind === "web" ? <Globe className="size-4" /> : <FileText className="size-4" />}</span>}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{s.name}</p>
                      {s.status === "indexing" ? (
                        <div className="mt-1.5 flex items-center gap-2">
                          <span className="h-1 flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary transition-[width] duration-700" style={{ width: \`\${s.progress}%\` }} /></span>
                          <span className="w-9 text-right text-xs tabular-nums text-muted-foreground">{Math.round(s.progress)}%</span>
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground">{s.status === "failed" ? "Couldn't extract text (scanned PDF). Enable OCR and retry." : \`\${s.chunks.toLocaleString()} chunks · \${s.size} · \${s.updated}\`}</p>
                      )}
                    </div>
                    {s.status === "indexed" ? <Badge size="sm" variant="success"><Check /> Indexed</Badge> : s.status === "indexing" ? <Badge size="sm" variant="info"><Spinner className="size-3" /> Indexing</Badge> : (
                      <Button size="xs" variant="outline" onPress={() => setSources((all) => all.map((x) => (x.id === s.id ? { ...x, status: "indexing", progress: 5, chunks: 260 } : x)))}><RefreshCw /> Retry</Button>
                    )}
                    {s.status === "failed" ? <AlertCircle className="hidden size-4 text-destructive sm:block" /> : <Button size="icon-xs" variant="ghost" aria-label={\`Remove \${s.name}\`} onPress={() => setSources((all) => all.filter((x) => x.id !== s.id))}><Trash2 /></Button>}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="grid min-w-0 grid-cols-1 content-start gap-6">
            <Tabs variant="segment" defaultSelectedKey="test">
              <TabList aria-label="Panel">
                <Tab id="test">Test retrieval</Tab>
                <Tab id="connect">Connectors</Tab>
              </TabList>
              <TabPanel id="test" className="outline-none">
                <SearchField aria-label="Test query" value={q} onChange={setQ} onSubmit={run} isPending={searching} placeholder="Ask a question your users would ask" />
                <p className="mt-2 text-xs text-muted-foreground">Top 3 chunks · hybrid search · reranked</p>
                <div className="mt-4 grid gap-3">
                  {searched ? CHUNKS.map((c, i) => (
                    <div key={i} className="animate-fade-in rounded-xl border bg-card p-4 shadow-xs" style={{ animationDelay: \`\${i * 80}ms\` }}>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="flex size-5 items-center justify-center rounded bg-muted font-semibold tabular-nums">{i + 1}</span>
                        <span className="min-w-0 flex-1 truncate font-medium">{c.src}</span>
                        <span className="text-muted-foreground">{c.page}</span>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-foreground/85">{c.text}</p>
                      <div className="mt-3 flex items-center gap-2">
                        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"><span className={cn("block h-full rounded-full", c.score > 0.75 ? "bg-success" : c.score > 0.6 ? "bg-warning" : "bg-muted-foreground/40")} style={{ width: \`\${c.score * 100}%\` }} /></span>
                        <span className="text-xs tabular-nums text-muted-foreground">{c.score.toFixed(2)}</span>
                      </div>
                    </div>
                  )) : <div className="flex flex-col items-center gap-2 py-10 text-sm text-muted-foreground"><Search className="size-5" />Searching {totalChunks.toLocaleString()} chunks…</div>}
                </div>
              </TabPanel>
              <TabPanel id="connect" className="grid gap-2 outline-none">
                {CONNECTORS.map((c) => (
                  <div key={c.n} className="flex items-center gap-3 rounded-xl border bg-card p-3">
                    <span className={cn("flex size-9 items-center justify-center rounded-lg text-sm font-bold", c.c)}>{c.n[0]}</span>
                    <span className="flex-1 text-sm font-medium">{c.n}</span>
                    {c.on ? <Badge variant="success" size="sm" dot>Syncing hourly</Badge> : <Button size="sm" variant="outline">Connect</Button>}
                  </div>
                ))}
              </TabPanel>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};