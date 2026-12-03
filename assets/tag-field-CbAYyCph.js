var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { TagField } from "@/components/ui/tag-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Tag Field",
  description: "Type and press Enter to add chips; Backspace removes the last, paste splits lists, and tags validate.",
  category: "Inputs",
  tags: ["tags", "chips", "tokens", "multi value", "emails", "keywords"],
  agent: "Use for free-form multi values (keywords, invite emails). Props: value/onChange (string[]), validateTag (return error or null), maxTags, delimiters (default [',']), transform. To pick from a fixed list use a multi-select ComboBox instead.",
} satisfies Meta

const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/

export default function Example() {
  const [emails, setEmails] = useState(["maya@lumen.app", "dev@northwind.io"])
  return (
    <div className="flex w-full max-w-lg flex-col gap-7">
      <TagField
        label="Invite teammates"
        placeholder="Add an email…"
        value={emails}
        onChange={setEmails}
        validateTag={(t) => (EMAIL.test(t) ? null : \`“\${t}” isn’t a valid email\`)}
        transform={(t) => t.trim().toLowerCase()}
        description={\`\${emails.length} people will get an invite to Orbit.\`}
      />
      <TagField
        label="Keywords"
        defaultValue={["accessibility", "react", "design systems"]}
        maxTags={5}
        description="Up to 5 keywords. Press Enter or comma to add."
      />
      <TagField label="Labels" placeholder="No labels" isDisabled defaultValue={["archived"]} />
    </div>
  )
}
`;export{e as default};