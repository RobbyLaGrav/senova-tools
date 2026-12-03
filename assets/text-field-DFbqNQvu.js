var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { TextField } from "@/components/ui/text-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Text Field",
  description: "Labelled input or textarea with description and native plus custom validation.",
  category: "Inputs",
  tags: ["input", "form", "textarea", "validation"],
  agent: "Always pass a label (or aria-label). Use type='email' / isRequired / validate for validation; errors show after blur or submit inside a Form.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-full max-w-sm gap-5">
      <TextField label="Email" type="email" placeholder="you@company.com" description="We'll never share it." isRequired />
      <TextField label="Bio" multiline rows={3} placeholder="Tell us about yourself" />
    </div>
  )
}
`;export{e as default};