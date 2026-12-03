var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { StickyActionBar, useUnsavedChanges } from "@/components/ui/sticky-action-bar"
import { TextField } from "@/components/ui/text-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Toaster, toast } from "@/components/ui/toast"
import { ChevronLeft, ChevronRight } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Sticky Action Bar",
  description: "A save bar that slides in when a form has unsaved changes, with a confirmed Discard, a pending Save, Cmd/Ctrl+S, a gentle shake when you try to leave, and a useUnsavedChanges hook for beforeunload.",
  category: "Layout",
  tags: ["save bar", "unsaved changes", "dirty form", "sticky footer", "beforeunload", "discard", "form actions", "cmd+s"],
  agent:
    "Use on edit forms and settings pages that save explicitly. Count changed fields, then \`const u = useUnsavedChanges(changes > 0)\` and render \`<StickyActionBar changes={changes} onSave={save} onDiscard={reset} nudgeKey={u.nudgeKey} />\` as the last child of the scroll container (position=\\"container\\", give the form bottom padding) or with position=\\"viewport\\". Wrap in-app links with \`u.guard(() => navigate())\` so the bar shakes instead of losing work. \`onSave\` may return a promise for the pending state. For forms that save on their own use Autosave Indicator.",
} satisfies Meta

interface Profile {
  name: string
  email: string
  title: string
  phone: string
  timezone: string
  bio: string
}

const SAVED: Profile = {
  name: "Lena Okafor",
  email: "lena.okafor@orbit.so",
  title: "Customer Success Lead",
  phone: "+44 20 7946 0321",
  timezone: "europe-london",
  bio: "Looks after Orbit's enterprise accounts in EMEA. Ask me about onboarding plans and renewals.",
}

const ZONES = [
  { id: "europe-london", name: "London (GMT+0)" },
  { id: "europe-berlin", name: "Berlin (GMT+1)" },
  { id: "america-new-york", name: "New York (GMT−5)" },
  { id: "asia-singapore", name: "Singapore (GMT+8)" },
]

const KEYS = Object.keys(SAVED) as (keyof Profile)[]

export default function Example() {
  const [saved, setSaved] = React.useState(SAVED)
  const [form, setForm] = React.useState(SAVED)
  const changes = KEYS.filter((k) => form[k] !== saved[k]).length
  const unsaved = useUnsavedChanges(changes > 0)
  const set = (k: keyof Profile) => (v: string) => setForm((f) => ({ ...f, [k]: v }))

  const save = async () => {
    await new Promise((r) => setTimeout(r, 900))
    setSaved(form)
  }
  const leave = (where: string) => unsaved.guard(() => toast.info(\`Opening \${where}\`, { description: "Nothing was lost: the profile had no unsaved changes." }))

  return (
    <div className="w-[720px] max-w-full">
      <div className="relative h-[480px] overflow-y-auto overscroll-contain rounded-2xl border bg-card shadow-xs [scrollbar-width:thin]">
        <div className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b bg-card/90 px-3 py-2 backdrop-blur-md">
          <Button size="sm" variant="ghost" onPress={() => leave("People")}>
            <ChevronLeft /> People
          </Button>
          <Button size="sm" variant="ghost" onPress={() => leave("Marco Bianchi's profile")}>
            Next <ChevronRight />
          </Button>
        </div>

        <form
          className="flex flex-col gap-5 px-5 pb-28 pt-5 @md:px-8"
          onSubmit={(e) => {
            e.preventDefault()
          }}
        >
          <header className="flex flex-wrap items-center gap-4">
            <Avatar name={form.name || "Lena Okafor"} size="xl" />
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-lg font-semibold tracking-tight">{saved.name}</h3>
              <p className="truncate text-sm text-muted-foreground">{saved.title} · Orbit</p>
            </div>
            <Badge variant={changes ? "warning" : "success"} dot>{changes ? "Editing" : "Up to date"}</Badge>
          </header>

          <div className="grid gap-4 @md:grid-cols-2">
            <TextField label="Full name" value={form.name} onChange={set("name")} isRequired />
            <TextField label="Work email" type="email" value={form.email} onChange={set("email")} />
            <TextField label="Job title" value={form.title} onChange={set("title")} />
            <TextField label="Phone" type="tel" value={form.phone} onChange={set("phone")} />
            <Select label="Time zone" items={ZONES} selectedKey={form.timezone} onSelectionChange={(k) => set("timezone")(String(k))} className="@md:col-span-2">
              {(z) => <SelectItem id={z.id}>{z.name}</SelectItem>}
            </Select>
            <TextField label="Bio" multiline rows={3} value={form.bio} onChange={set("bio")} description="Shown on your profile card and in email signatures." className="@md:col-span-2" />
          </div>
        </form>

        <StickyActionBar changes={changes} onSave={save} onDiscard={() => setForm(saved)} nudgeKey={unsaved.nudgeKey} successToast="Profile saved" />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Edit any field to bring up the bar. Try People or Next with changes pending, or press Cmd/Ctrl+S.</p>
      <Toaster />
    </div>
  )
}
`;export{e as default};