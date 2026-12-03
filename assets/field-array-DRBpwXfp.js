var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { FieldArray } from "@/components/ui/field-array"
import { TextField } from "@/components/ui/text-field"
import { Select, SelectItem } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Toaster, toast } from "@/components/ui/toast"
import { Check, Users } from "@/components/ui/icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Field Array",
  description: "Repeatable rows of fields with add, remove with Undo, drag or keyboard reordering, min and max rows and an empty state.",
  category: "Forms",
  tags: ["repeater", "dynamic fields", "add row", "array", "list editor", "contacts", "reorder", "form builder"],
  agent:
    "Use when a form collects a list of the same thing (contacts, line items, links, phone numbers). Pass rows with a stable \`id\` as \`value\` + \`onChange\`, a \`createItem\` factory, and render each row's fields with \`children(index, item, update)\`. \`min\`/\`max\` limit the count, \`itemName\` and \`getItemLabel\` word the buttons, toasts and screen reader messages. Needs a <Toaster /> for the Undo toast. For reordering plain items without fields use Sortable List.",
} satisfies Meta

interface Contact {
  id: string
  name: string
  role: string
  email: string
}

const ROLES = ["Decision maker", "Champion", "Billing", "Technical", "Legal"]

const INITIAL: Contact[] = [
  { id: "c1", name: "Maya Chen", role: "Decision maker", email: "maya.chen@northwind.io" },
  { id: "c2", name: "Daniel Okafor", role: "Billing", email: "d.okafor@northwind.io" },
  { id: "c3", name: "Priya Raman", role: "Technical", email: "priya@northwind" },
]

let seq = 10
const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/

function validate(c: Contact) {
  const e: Partial<Record<"name" | "email", string>> = {}
  if (!c.name.trim()) e.name = "Add a name."
  if (!c.email.trim()) e.email = "Add an email address."
  else if (!EMAIL.test(c.email.trim())) e.email = "Enter a full email, like name@company.com."
  return e
}

export default function Example() {
  const [contacts, setContacts] = React.useState<Contact[]>(INITIAL)
  const [showErrors, setShowErrors] = React.useState(false)
  const [saved, setSaved] = React.useState<Contact[] | null>(null)
  const errors = contacts.map(validate)
  const errorCount = errors.reduce((n, e) => n + Object.keys(e).length, 0)

  const save = () => {
    setShowErrors(true)
    if (errorCount > 0) {
      toast.error(\`Fix \${errorCount} \${errorCount === 1 ? "field" : "fields"} before saving\`)
      setSaved(null)
      return
    }
    const clean = contacts.map((c, i) => ({ ...c, name: c.name.trim(), email: c.email.trim().toLowerCase(), primary: i === 0 }))
    setSaved(clean)
    toast.success("Contacts saved", { description: \`\${clean.length} \${clean.length === 1 ? "contact" : "contacts"} on Northwind Traders.\` })
  }

  return (
    <div className="flex w-[760px] max-w-full flex-col gap-4">
      <section className="rounded-2xl border bg-card p-4 shadow-xs @xl:p-5">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Users className="size-4.5" />
          </span>
          <div className="min-w-0">
            <h3 className="text-base font-semibold tracking-tight">Contacts for this account</h3>
            <p className="text-xs text-muted-foreground">Northwind Traders · the first contact is the primary</p>
          </div>
        </div>
        <FieldArray
          label="Contacts"
          hideLabel
          itemName="contact"
          value={contacts}
          onChange={(rows) => {
            setContacts(rows)
            setSaved(null)
          }}
          min={1}
          max={5}
          createItem={() => ({ id: \`c\${++seq}\`, name: "", role: "Champion", email: "" })}
          getItemLabel={(c) => c.name}
        >
          {(index, c, update) => {
            const e = showErrors ? errors[index] : {}
            return (
              <div className="grid grid-cols-1 gap-3 @lg:grid-cols-[minmax(0,1fr)_9.5rem_minmax(0,1.2fr)]">
                <TextField
                  label={
                    <span className="inline-flex items-center gap-1.5">
                      Name {index === 0 ? <Badge size="sm" variant="soft" className="-my-1">Primary</Badge> : null}
                    </span>
                  }
                  value={c.name}
                  onChange={(name) => update({ name })}
                  placeholder="Full name"
                  isInvalid={!!e.name}
                  errorMessage={e.name}
                />
                <Select label="Role" selectedKey={c.role} onSelectionChange={(k) => update({ role: String(k) })}>
                  {ROLES.map((r) => <SelectItem key={r} id={r}>{r}</SelectItem>)}
                </Select>
                <TextField
                  label="Email"
                  type="email"
                  value={c.email}
                  onChange={(email) => update({ email })}
                  placeholder="name@company.com"
                  isInvalid={!!e.email}
                  errorMessage={e.email}
                />
              </div>
            )
          }}
        </FieldArray>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p className="text-xs text-muted-foreground">
            {showErrors && errorCount > 0 ? <span className="font-medium text-destructive">{errorCount} {errorCount === 1 ? "field needs" : "fields need"} attention</span> : "Drag the handle or press Alt+↑ / Alt+↓ to reorder."}
          </p>
          <Button size="sm" onPress={save}>
            <Check /> Save contacts
          </Button>
        </div>
      </section>

      <aside className="flex min-w-0 flex-col gap-2 rounded-2xl border bg-muted/30 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium">Saved payload</p>
          {saved ? <Badge size="sm" variant="success" dot>Saved</Badge> : <Badge size="sm" variant="outline">Unsaved</Badge>}
        </div>
        <pre className="max-h-64 overflow-auto rounded-lg border bg-background p-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
          {saved ? JSON.stringify(saved, null, 2) : "// Press Save contacts to see the validated JSON here."}
        </pre>
      </aside>
      <Toaster />
    </div>
  )
}
`;export{e as default};