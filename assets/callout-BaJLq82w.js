var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Callout } from "@/components/ui/callout"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Callout",
  description: "Docs-style aside in five types (note, tip, important, warning, danger) with icon, accent rule, inline code and link styling.",
  category: "Feedback",
  tags: ["callout", "admonition", "docs", "note", "tip", "warning", "aside"],
  agent: "Use inside documentation, guides and changelogs. \`type\` picks colour and icon, \`title\` overrides the default heading (or false to hide). For app status messages use Alert.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex w-[620px] max-w-full flex-col gap-3">
      <Callout type="note">
        Webhooks are retried with exponential backoff for up to 72 hours. Return a <code>2xx</code> within 10 seconds to acknowledge.
      </Callout>
      <Callout type="tip" title="Faster local development">
        Run <code>senova dev --tunnel</code> to receive production-like webhooks on localhost.
      </Callout>
      <Callout type="important">
        API keys created before Oct 1 use the legacy scope format. <a href="#">Rotate them</a> to unlock fine-grained permissions.
      </Callout>
      <Callout type="warning">Changing the default currency recalculates every open invoice. This can take a few minutes.</Callout>
      <Callout type="danger" title="Irreversible">
        Deleting a workspace removes all contacts, deals and files immediately. Exports are not kept.
      </Callout>
    </div>
  )
}
`;export{e as default};