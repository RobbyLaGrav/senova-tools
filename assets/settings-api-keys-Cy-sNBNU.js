var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { BookOpen, KeyRound, Plus, ShieldAlert, Terminal, Trash2, AlertTriangle as TriangleAlert } from "@/components/ui/icons"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { TextField } from "@/components/ui/text-field"
import { Select, SelectItem } from "@/components/ui/select"
import { RadioGroup, Radio } from "@/components/ui/radio-group"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { Badge } from "@/components/ui/badge"
import { CopyButton } from "@/components/ui/copy-button"
import { EmptyState } from "@/components/ui/empty-state"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Settings: API keys",
  description: "API key management: key list with masked prefixes, scopes, last-used and expiry, a create-key dialog that reveals the secret exactly once with copy, and revoke with confirmation.",
  category: "Settings",
  tags: ["settings", "api keys", "tokens", "developer", "secrets", "credentials"],
  agent: "Use at /settings/api-keys. Replace KEYS and generate the secret server-side in onSubmit; never store or show it again after the reveal step. Revoke removes the row after confirmation.",
  height: 840,
} satisfies Meta

type Scope = "full" | "read" | "restricted"

interface ApiKey {
  id: string
  name: string
  prefix: string
  scope: Scope
  created: string
  lastUsed: string
  expires: string
  env: "live" | "test"
}

const KEYS: ApiKey[] = [
  { id: "k1", name: "Production backend", prefix: "sk_live_4f9a", scope: "full", created: "Mar 2, 2026", lastUsed: "2 minutes ago", expires: "Never", env: "live" },
  { id: "k2", name: "Analytics export (read only)", prefix: "sk_live_b21c", scope: "read", created: "Jul 18, 2026", lastUsed: "Yesterday", expires: "Jan 18, 2027", env: "live" },
  { id: "k3", name: "Zapier", prefix: "sk_live_77de", scope: "restricted", created: "Sep 9, 2026", lastUsed: "Nov 20", expires: "Never", env: "live" },
  { id: "k4", name: "Local development", prefix: "sk_test_0c3e", scope: "full", created: "Oct 1, 2026", lastUsed: "Never", expires: "Dec 31, 2026", env: "test" },
]

const SCOPE_LABEL: Record<Scope, string> = { full: "Full access", read: "Read only", restricted: "Restricted" }

function randomSecret(env: string) {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
  let s = ""
  for (let i = 0; i < 32; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return \`sk_\${env}_\${s}\`
}

export default function SettingsApiKeys() {
  const [keys, setKeys] = React.useState(KEYS)
  const [open, setOpen] = React.useState(false)
  const [secret, setSecret] = React.useState<string | null>(null)
  const [revoking, setRevoking] = React.useState<ApiKey | null>(null)

  const create = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const env = String(d.get("env") || "live")
    const s = randomSecret(env)
    setKeys((k) => [{ id: \`k\${Date.now()}\`, name: String(d.get("name")), prefix: s.slice(0, 12), scope: (String(d.get("scope") || "full") as Scope), created: "Just now", lastUsed: "Never", expires: String(d.get("expiry")) === "never" ? "Never" : \`In \${d.get("expiry")} days\`, env: env as "live" | "test" }, ...k])
    setSecret(s)
  }

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 p-4 sm:p-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">API keys</h1>
            <p className="mt-1 text-sm text-muted-foreground">Authenticate requests to the Ledgerly API. Treat keys like passwords.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onPress={() => toast.info("Opening the API reference", { description: "docs.northwind.dev/api opens in a new tab." })}><BookOpen /> API docs</Button>
            <Dialog isOpen={open} onOpenChange={(o) => { setOpen(o); if (!o) setSecret(null) }}>
              <Button size="sm"><Plus /> Create key</Button>
              <DialogContent isDismissable={!secret}>
                {({ close }) =>
                  secret ? (
                    <>
                      <DialogHeader>
                        <DialogTitle>Save your secret key</DialogTitle>
                        <DialogDescription>This is the only time it will be shown. Store it in your secrets manager now.</DialogDescription>
                      </DialogHeader>
                      <div className="flex items-center gap-2 rounded-xl border bg-muted/50 p-2 pl-3">
                        <code className="min-w-0 flex-1 break-all font-mono text-xs">{secret}</code>
                        <CopyButton value={secret} label="Copy" variant="outline" size="sm" />
                      </div>
                      <p className="flex items-start gap-2 rounded-lg bg-warning/12 p-3 text-xs text-warning-foreground dark:text-warning"><TriangleAlert className="mt-0.5 size-3.5 shrink-0" /> If you lose it, revoke this key and create a new one.</p>
                      <DialogFooter><Button onPress={close}>I've saved it</Button></DialogFooter>
                    </>
                  ) : (
                    <>
                      <DialogHeader>
                        <DialogTitle>Create API key</DialogTitle>
                        <DialogDescription>Give it a name you'll recognise in logs.</DialogDescription>
                      </DialogHeader>
                      <Form onSubmit={create} className="grid gap-4">
                        <TextField name="name" label="Name" placeholder="e.g. Billing worker" isRequired autoFocus />
                        <RadioGroup name="scope" label="Permissions" defaultValue="restricted">
                          <Radio value="full" description="Read and write every resource">Full access</Radio>
                          <Radio value="read" description="Read-only access to all resources">Read only</Radio>
                          <Radio value="restricted" description="Customers and invoices only">Restricted</Radio>
                        </RadioGroup>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Select name="env" label="Environment" defaultSelectedKey="live">
                            <SelectItem id="live">Live</SelectItem>
                            <SelectItem id="test">Test</SelectItem>
                          </Select>
                          <Select name="expiry" label="Expires" defaultSelectedKey="90">
                            <SelectItem id="30">In 30 days</SelectItem>
                            <SelectItem id="90">In 90 days</SelectItem>
                            <SelectItem id="365">In 1 year</SelectItem>
                            <SelectItem id="never">Never</SelectItem>
                          </Select>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onPress={close}>Cancel</Button>
                          <Button type="submit"><KeyRound /> Create key</Button>
                        </DialogFooter>
                      </Form>
                    </>
                  )
                }
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <div className="flex items-start gap-3 rounded-xl border border-info/30 bg-info/[0.06] p-4 text-sm">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-info" />
          <p>Never expose secret keys in client-side code. Use <span className="font-medium">restricted keys</span> with the fewest permissions each integration needs.</p>
        </div>

        {keys.length ? (
          <ul className="divide-y rounded-2xl border bg-card shadow-xs">
            {keys.map((k) => (
              <li key={k.id} className={cn("grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 p-4 sm:px-5", k.lastUsed === "Never" && k.created === "Just now" && "animate-fade-in bg-primary/[0.03]")}>
                <span className={cn("flex size-9 items-center justify-center rounded-lg", k.env === "live" ? "bg-success/12 text-success" : "bg-warning/18 text-warning")}><KeyRound className="size-4" /></span>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                    <span className="truncate">{k.name}</span>
                    <Badge variant={k.env === "live" ? "success" : "warning"} size="sm">{k.env}</Badge>
                    <Badge variant="outline" size="sm">{SCOPE_LABEL[k.scope]}</Badge>
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">{k.prefix}••••••••</code>
                    <span>Created {k.created}</span>
                    <span>{k.lastUsed === "Never" ? "Never used" : \`Last used \${k.lastUsed}\`}</span>
                    <span>Expires {k.expires}</span>
                  </p>
                </div>
                <Button variant="ghost" size="sm" className="text-destructive" onPress={() => setRevoking(k)}><Trash2 /> <span className="hidden sm:inline">Revoke</span></Button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState variant="dashed" icon={<KeyRound />} title="No API keys" description="Create a key to start making authenticated requests." actions={<Button size="sm" onPress={() => setOpen(true)}><Plus /> Create key</Button>} />
        )}

        <section className="rounded-2xl border bg-card p-5 shadow-xs">
          <h2 className="flex items-center gap-2 text-sm font-semibold"><Terminal className="size-4" /> Quick test</h2>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-muted/60 p-4 font-mono text-xs leading-relaxed">{\`curl https://api.ledgerly.dev/v1/customers \\\\
  -H "Authorization: Bearer sk_live_4f9a••••••••"\`}</pre>
        </section>
      </div>

      <DialogContent isOpen={!!revoking} onOpenChange={(o) => !o && setRevoking(null)} role="alertdialog" size="sm">
        {({ close }) => (
          <>
            <DialogHeader>
              <DialogTitle>Revoke “{revoking?.name}”?</DialogTitle>
              <DialogDescription>Requests using this key will fail immediately. This can't be undone.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onPress={close}>Cancel</Button>
              <Button variant="destructive" onPress={() => { setKeys((all) => all.filter((x) => x.id !== revoking?.id)); close() }}>Revoke key</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
      <Toaster />
    </div>
  )
}
`;export{e as default};