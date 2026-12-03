var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CheckCircle2 } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Form, FormActions, FormGrid } from "@/components/ui/form"
import { FormErrorSummary, type FormError } from "@/components/ui/form-error-summary"
import { TextField } from "@/components/ui/text-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Form Error Summary",
  description: "Shown after a failed submit: lists every error, takes focus for screen readers, and links each message to its field.",
  category: "Forms",
  tags: ["validation", "errors", "accessibility", "error list", "gov.uk"],
  agent: "Render <FormErrorSummary errors={[{ fieldId, message }]}/> at the top of long forms after submit fails. fieldId must be the input's id (pass id to the field). Pair with Form validationErrors so each field shows its own message too. Short forms can rely on inline errors alone.",
} satisfies Meta

const rules: Record<string, (v: string) => string | null> = {
  company: (v) => (v.trim() ? null : "Enter your company name"),
  email: (v) => (/^\\S+@\\S+\\.\\S+$/.test(v) ? null : "Enter an email address like name@company.com"),
  seats: (v) => (Number(v) >= 1 && Number(v) <= 500 ? null : "Seats must be a number between 1 and 500"),
  vat: (v) => (!v || /^[A-Z]{2}[0-9A-Z]{8,12}$/.test(v) ? null : "VAT number must start with a country code, like DE123456789"),
}

export default function Example() {
  const [errors, setErrors] = React.useState<FormError[]>([])
  const [done, setDone] = React.useState(false)
  const fieldErrors = Object.fromEntries(errors.map((e) => [e.fieldId.replace("fes-", ""), e.message]))

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    const next = Object.entries(rules)
      .map(([name, rule]) => ({ fieldId: \`fes-\${name}\`, message: rule(data[name] ?? "") }))
      .filter((x): x is FormError => !!x.message)
    setErrors(next)
    setDone(next.length === 0)
  }

  return (
    <Form onSubmit={onSubmit} validationErrors={fieldErrors} validationBehavior="aria" className="w-full max-w-xl gap-6 rounded-2xl border bg-card p-6 shadow-sm">
      <div>
        <h3 className="text-base font-semibold tracking-tight">Billing details</h3>
        <p className="text-sm text-muted-foreground">Submit as is to see the summary, then follow a link.</p>
      </div>
      <FormErrorSummary errors={errors} />
      {done ? (
        <p className="flex items-center gap-2 rounded-xl bg-success/10 p-3 text-sm text-success" role="status">
          <CheckCircle2 className="size-4" /> Billing details saved.
        </p>
      ) : null}
      <FormGrid>
        <TextField id="fes-company" name="company" label="Company" placeholder="Northwind Ltd" />
        <TextField id="fes-email" name="email" label="Billing email" defaultValue="finance@northwind" />
        <TextField id="fes-seats" name="seats" label="Seats" type="number" defaultValue="0" />
        <TextField id="fes-vat" name="vat" label="VAT number" defaultValue="123" description="Optional" />
      </FormGrid>
      <FormActions>
        <Button type="submit">Save billing details</Button>
      </FormActions>
    </Form>
  )
}
`;export{e as default};