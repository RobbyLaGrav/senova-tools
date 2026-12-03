var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Dialog as AriaDialog, Modal, ModalOverlay } from "react-aria-components"
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, Info, Menu as MenuIcon, Pencil, Search, ThumbsDown, ThumbsUp, X } from "@/components/ui/icons"
import { GitHubIcon } from "@/components/ui/brand-icons"
import { TableOfContents } from "@/components/ui/table-of-contents"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Menu, MenuItem, MenuPopover, MenuTrigger } from "@/components/ui/menu"
import { SearchField } from "@/components/ui/search-field"
import { Toaster, toast } from "@/components/ui/toast"
import { Badge } from "@/components/ui/badge"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Shell: documentation site",
  description: "Three-column docs layout: grouped page navigation on the left, readable article with code and callouts in the middle, and a scrollspy table of contents on the right.",
  category: "Application Shells",
  tags: ["docs", "documentation", "table of contents", "scrollspy", "knowledge base", "layout"],
  agent: "Use for developer docs, help centres and handbooks. Replace NAV with your page tree and the article with your MDX output; TOC items must match heading ids. Left nav becomes a drawer below lg; the TOC hides below xl.",
  height: 840,
} satisfies Meta

const NAV = [
  { group: "Getting started", items: ["Introduction", "Quickstart", "Installation", "Project structure"] },
  { group: "Core concepts", items: ["Authentication", "Webhooks", "Rate limits", "Idempotency", "Errors"] },
  { group: "API reference", items: ["Customers", "Invoices", "Subscriptions", "Events"] },
]

const TOC = [
  { id: "overview", label: "Overview" },
  { id: "verify", label: "Verifying signatures" },
  { id: "verify-node", label: "Node.js", level: 3 },
  { id: "verify-python", label: "Python", level: 3 },
  { id: "retries", label: "Retries and backoff" },
  { id: "best-practices", label: "Best practices" },
]

function Code({ lang, children }: { lang: string; children: string }) {
  return (
    <div className="my-5 overflow-hidden rounded-xl border bg-muted/40">
      <div className="flex items-center justify-between border-b px-4 py-2 text-xs text-muted-foreground">
        <span className="font-mono">{lang}</span>
        <AriaButton
          className="rounded outline-none data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
          onPress={() => {
            void navigator.clipboard?.writeText(children).catch(() => {})
            toast.success(\`Copied \${lang}\`)
          }}
        >
          Copy
        </AriaButton>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-foreground/90">{children}</pre>
    </div>
  )
}

function NavTree({ active, onSelect }: { active: string; onSelect: (s: string) => void }) {
  return (
    <nav aria-label="Documentation" className="space-y-6 text-sm">
      {NAV.map((g) => (
        <div key={g.group}>
          <p className="mb-2 px-2 text-xs font-semibold text-foreground">{g.group}</p>
          <ul className="space-y-0.5 border-l">
            {g.items.map((i) => (
              <li key={i}>
                <AriaButton
                  onPress={() => onSelect(i)}
                  aria-current={active === i ? "page" : undefined}
                  className={cn(
                    "-ml-px block w-full border-l px-3 py-1.5 text-left outline-none transition-colors data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                    active === i ? "border-primary font-medium text-primary" : "border-transparent text-muted-foreground data-[hovered]:border-foreground/30 data-[hovered]:text-foreground",
                  )}
                >
                  {i}
                </AriaButton>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

/** A quick-find dialog: type to filter, Enter or click opens a result. */
function SearchDialog({ trigger, items, placeholder, onPick }: { trigger: React.ReactElement; items: { id: string; label: string; hint?: string }[]; placeholder: string; onPick: (id: string) => void }) {
  const [q, setQ] = React.useState("")
  const results = items.filter((i) => \`\${i.label} \${i.hint ?? ""}\`.toLowerCase().includes(q.toLowerCase())).slice(0, 8)
  return (
    <Dialog onOpenChange={(o) => o && setQ("")}>
      {trigger}
      <DialogContent size="md" aria-label={placeholder} hideClose className="mt-[10vh] self-start">
        {({ close }) => (
          <>
            <SearchField aria-label={placeholder} placeholder={placeholder} value={q} onChange={setQ} autoFocus onSubmit={() => { if (results[0]) { onPick(results[0].id); close() } }} />
            <ul className="-mx-2 max-h-72 overflow-y-auto">
              {results.map((r) => (
                <li key={r.id}>
                  <AriaButton onPress={() => { onPick(r.id); close() }} className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-2 text-left text-sm outline-none data-[hovered]:bg-accent data-[focus-visible]:bg-accent">
                    <span className="truncate">{r.label}</span>
                    {r.hint ? <span className="shrink-0 text-xs text-muted-foreground">{r.hint}</span> : null}
                  </AriaButton>
                </li>
              ))}
              {!results.length ? <li className="px-2 py-6 text-center text-sm text-muted-foreground">No results for “{q}”</li> : null}
            </ul>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default function ShellDocs() {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [active, setActive] = React.useState("Webhooks")
  const [drawer, setDrawer] = React.useState(false)
  const [version, setVersion] = React.useState("v3.2")
  const [helpful, setHelpful] = React.useState<"yes" | "no" | null>(null)
  const group = NAV.find((g) => g.items.includes(active))?.group ?? "Core concepts"

  return (
    <div className="flex h-svh min-h-[640px] flex-col bg-background text-foreground">
      <header className="z-20 flex h-14 shrink-0 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur sm:px-6">
        <Button variant="ghost" size="icon-sm" aria-label="Open navigation" className="lg:hidden" onPress={() => setDrawer(true)}>
          <MenuIcon />
        </Button>
        <span className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground"><BookOpen className="size-4" /></span>
          Ledgerly <span className="font-normal text-muted-foreground">Docs</span>
        </span>
        <MenuTrigger>
          <AriaButton className="hidden items-center gap-1 rounded-md border px-2 py-0.5 text-xs text-muted-foreground outline-none sm:flex">
            {version} <ChevronDown className="size-3" />
          </AriaButton>
          <MenuPopover placement="bottom start" className="min-w-36">
            <Menu aria-label="Docs version" selectionMode="single" selectedKeys={[version]} onAction={(k) => { setVersion(String(k)); if (k !== "v3.2") toast.info(\`Showing docs for \${k}\`, { description: "Some pages differ from the latest release." }) }}>
              <MenuItem id="v3.2">v3.2 (latest)</MenuItem>
              <MenuItem id="v3.1">v3.1</MenuItem>
              <MenuItem id="v2.x">v2.x (legacy)</MenuItem>
            </Menu>
          </MenuPopover>
        </MenuTrigger>
        <div className="ml-auto">
          <SearchDialog
            placeholder="Search documentation"
            items={NAV.flatMap((g) => g.items.map((i) => ({ id: i, label: i, hint: g.group })))}
            onPick={setActive}
            trigger={
              <AriaButton className="flex h-8 w-9 items-center justify-center gap-2 rounded-lg border bg-muted/40 text-sm text-muted-foreground outline-none data-[hovered]:bg-muted sm:w-48 sm:justify-start sm:px-2.5 lg:w-64" aria-label="Search docs">
                <Search className="size-4 shrink-0" />
                <span className="hidden flex-1 text-left sm:inline">Search documentation…</span>
                <Kbd size="sm" className="hidden sm:inline-flex">⌘K</Kbd>
              </AriaButton>
            }
          />
        </div>
        <nav className="hidden items-center gap-4 text-sm text-muted-foreground md:flex">
          <span>Guides</span>
          <span className="text-foreground">API</span>
          <span>Changelog</span>
        </nav>
        <Button variant="ghost" size="icon-sm" aria-label="GitHub" className="hidden sm:inline-flex" onPress={() => toast.info("ledgerly/ledgerly-node", { description: "The SDK repository opens on GitHub in a new tab." })}><GitHubIcon /></Button>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-64 shrink-0 overflow-y-auto border-r px-4 py-6 lg:block">
          <NavTree active={active} onSelect={setActive} />
        </aside>

        <div ref={scrollRef} className="min-w-0 flex-1 overflow-y-auto scroll-smooth">
          <div className="mx-auto flex max-w-5xl gap-10 px-4 py-8 sm:px-8 lg:py-10">
            <article className="min-w-0 max-w-[68ch] flex-1">
              <Breadcrumbs items={[{ id: "group", label: group, href: "#" }, { id: "page", label: active }]} onAction={(k) => { if (k === "group") setActive(NAV.find((g) => g.group === group)!.items[0]) }} />
              <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{active}</h1>
              <p className="mt-3 text-lg text-muted-foreground">Receive signed, real-time notifications when invoices are paid, subscriptions change or payouts land.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="soft">Stable</Badge>
                <Badge variant="outline">Updated Nov 21, 2026</Badge>
              </div>

              <h2 id="overview" className="mt-10 scroll-mt-6 text-xl font-semibold tracking-tight">Overview</h2>
              <p className="mt-3 leading-7 text-foreground/85">
                Every event is delivered as an HTTPS <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[13px]">POST</code> with a JSON body. Respond with any <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[13px]">2xx</code> within 10 seconds to acknowledge it; anything else is treated as a failure and retried.
              </p>
              <div className="mt-5 flex gap-3 rounded-xl border border-info/30 bg-info/[0.06] p-4 text-sm">
                <Info className="mt-0.5 size-4 shrink-0 text-info" />
                <p className="leading-6">Endpoints in test mode receive events from test data only. Create a separate endpoint for live mode when you are ready to launch.</p>
              </div>

              <h2 id="verify" className="mt-10 scroll-mt-6 text-xl font-semibold tracking-tight">Verifying signatures</h2>
              <p className="mt-3 leading-7 text-foreground/85">
                Each request carries a <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[13px]">Ledgerly-Signature</code> header: an HMAC-SHA256 of the timestamp and raw body using your endpoint secret. Always verify it before trusting the payload.
              </p>
              <h3 id="verify-node" className="mt-6 scroll-mt-6 font-semibold">Node.js</h3>
              <Code lang="server.ts">{\`import { verify } from "@ledgerly/node"

app.post("/webhooks", raw(), (req, res) => {
  const event = verify(req.body, req.headers["ledgerly-signature"], SECRET)
  if (event.type === "invoice.paid") fulfil(event.data)
  res.sendStatus(200)
})\`}</Code>
              <h3 id="verify-python" className="mt-6 scroll-mt-6 font-semibold">Python</h3>
              <Code lang="app.py">{\`event = ledgerly.Webhook.verify(
    payload=request.data,
    signature=request.headers["Ledgerly-Signature"],
    secret=SECRET,
)\`}</Code>

              <h2 id="retries" className="mt-10 scroll-mt-6 text-xl font-semibold tracking-tight">Retries and backoff</h2>
              <p className="mt-3 leading-7 text-foreground/85">Failed deliveries are retried up to 16 times over three days with exponential backoff. After the final attempt the endpoint is disabled and workspace admins are emailed.</p>
              <div className="mt-5 overflow-x-auto rounded-xl border">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                    <tr><th className="px-4 py-2 font-medium">Attempt</th><th className="px-4 py-2 font-medium">Delay</th><th className="px-4 py-2 font-medium">Cumulative</th></tr>
                  </thead>
                  <tbody className="divide-y">
                    {[["1", "Immediate", "0s"], ["2", "1 minute", "1m"], ["5", "1 hour", "1h 26m"], ["16", "12 hours", "3 days"]].map((r) => (
                      <tr key={r[0]}>{r.map((c, i) => <td key={i} className="px-4 py-2 tabular-nums">{c}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h2 id="best-practices" className="mt-10 scroll-mt-6 text-xl font-semibold tracking-tight">Best practices</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-foreground/85">
                <li>Return 200 first, then process asynchronously in a queue.</li>
                <li>Store the event id and ignore duplicates: deliveries are at-least-once.</li>
                <li>Roll secrets with the 24-hour overlap window, never by deleting the endpoint.</li>
              </ul>

              <div className="mt-12 flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  {helpful ? "Thanks for the feedback!" : "Was this page helpful?"}
                  <Button variant={helpful === "yes" ? "default" : "outline"} size="icon-xs" aria-label="Yes" aria-pressed={helpful === "yes"} onPress={() => setHelpful("yes")}><ThumbsUp /></Button>
                  <Button variant={helpful === "no" ? "default" : "outline"} size="icon-xs" aria-label="No" aria-pressed={helpful === "no"} onPress={() => { setHelpful("no"); toast("Sorry about that", { description: "Your feedback goes straight to the docs team." }) }}><ThumbsDown /></Button>
                </div>
                <Button variant="link" size="sm" onPress={() => toast.info("Edit on GitHub", { description: \`docs/\${active.toLowerCase().replace(/\\s+/g, "-")}.mdx opens in the editor.\` })}><Pencil /> Edit this page</Button>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <AriaButton onPress={() => setActive("Authentication")} className="rounded-xl border p-4 text-left outline-none data-[hovered]:border-foreground/25">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground"><ArrowLeft className="size-3" /> Previous</span>
                  <span className="mt-1 block font-medium">Authentication</span>
                </AriaButton>
                <AriaButton onPress={() => setActive("Rate limits")} className="rounded-xl border p-4 text-right outline-none data-[hovered]:border-foreground/25">
                  <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">Next <ArrowRight className="size-3" /></span>
                  <span className="mt-1 block font-medium">Rate limits</span>
                </AriaButton>
              </div>
            </article>
            <aside className="sticky top-10 hidden h-fit w-52 shrink-0 xl:block">
              <TableOfContents items={TOC} root={scrollRef} offset={40} />
            </aside>
          </div>
        </div>
      </div>

      <ModalOverlay isOpen={drawer} onOpenChange={setDrawer} isDismissable className="fixed inset-0 z-50 bg-black/40 data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
        <Modal className="fixed inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto border-r bg-background p-4 shadow-xl outline-none data-[entering]:animate-slide-in-left data-[exiting]:animate-slide-out-left">
          <AriaDialog aria-label="Documentation navigation" className="outline-none">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-semibold">Ledgerly Docs</span>
              <Button variant="ghost" size="icon-sm" aria-label="Close" slot="close"><X /></Button>
            </div>
            <NavTree active={active} onSelect={(s) => { setActive(s); setDrawer(false) }} />
          </AriaDialog>
        </Modal>
      </ModalOverlay>
      <Toaster />
    </div>
  )
}
`;export{e as default};