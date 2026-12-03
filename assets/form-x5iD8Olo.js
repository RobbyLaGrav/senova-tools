var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CheckCircle2 } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Form, FormActions, FormGrid, FormSection } from "@/components/ui/form"
import { Select, SelectItem } from "@/components/ui/select"
import { TextField } from "@/components/ui/text-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Form",
  description: "Form layout primitives (sections, responsive grid, action bar) on React Aria Form, with native, custom and server validation.",
  category: "Forms",
  tags: ["form", "validation", "layout", "settings", "account"],
  agent: "Wrap fields in <Form onSubmit>. Group with FormSection (title + description), lay out with FormGrid columns, end with FormActions. Field validation comes from props (isRequired, type, minLength, pattern, validate); pass server errors via validationErrors keyed by name. Show many errors at once with FormErrorSummary.",
} satisfies Meta

const TAKEN = ["admin", "ada", "support"]

export default function Example() {
  const [saved, setSaved] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)
  const [serverErrors, setServerErrors] = React.useState<Record<string, string>>({})

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    setPending(true)
    setSaved(null)
    setTimeout(() => {
      setPending(false)
      if (data.email?.endsWith("@example.org")) {
        setServerErrors({ email: "This address is already linked to another workspace." })
        return
      }
      setServerErrors({})
      setSaved(data.name ?? "")
    }, 700)
  }

  return (
    <Form onSubmit={onSubmit} validationErrors={serverErrors} className="w-full max-w-3xl rounded-2xl border bg-card p-6 shadow-sm @xl:p-8">
      <FormSection title="Profile" description="How you appear to teammates in comments and mentions.">
        <FormGrid>
          <TextField name="name" label="Full name" defaultValue="Ada Okafor" isRequired autoComplete="name" />
          <TextField
            name="username"
            label="Username"
            defaultValue="ada"
            isRequired
            pattern="[a-z0-9_]{3,20}"
            description="3–20 lowercase letters, numbers or _."
            validate={(v) => (TAKEN.includes(v) ? \`@\${v} is taken. Try @\${v}_\${new Date().getFullYear() % 100}.\` : null)}
            errorMessage={({ validationDetails, validationErrors }) => (validationDetails.patternMismatch ? "Use 3–20 lowercase letters, numbers or underscores." : validationErrors.join(" "))}
          />
        </FormGrid>
        <TextField name="bio" label="Bio" multiline rows={3} maxLength={160} placeholder="Product designer in Lisbon. Into type and tiny tools." description="Up to 160 characters." />
      </FormSection>
      <FormSection title="Account" description="Sign-in details. We'll send a confirmation if you change your email.">
        <FormGrid>
          <TextField name="email" type="email" label="Work email" defaultValue="ada@example.org" isRequired autoComplete="email" description="Try any other domain to save." />
          <Select name="role" label="Role" defaultSelectedKey="design" isRequired>
            <SelectItem id="design">Design</SelectItem>
            <SelectItem id="engineering">Engineering</SelectItem>
            <SelectItem id="product">Product</SelectItem>
            <SelectItem id="ops">Operations</SelectItem>
          </Select>
          <TextField name="password" type="password" label="New password" minLength={8} autoComplete="new-password" placeholder="Leave blank to keep" description="At least 8 characters." className="@xl:col-span-2" />
        </FormGrid>
      </FormSection>
      <FormActions align="between">
        <p className="flex h-5 items-center gap-1.5 text-sm text-success" aria-live="polite">
          {saved !== null ? <><CheckCircle2 className="size-4" /> Saved changes for {saved}</> : null}
        </p>
        <div className="flex flex-col-reverse gap-2 @xl:flex-row">
          <Button type="reset" variant="outline" onPress={() => { setServerErrors({}); setSaved(null) }}>Reset</Button>
          <Button type="submit" isPending={pending}>Save changes</Button>
        </div>
      </FormActions>
    </Form>
  )
}
`;export{e as default};