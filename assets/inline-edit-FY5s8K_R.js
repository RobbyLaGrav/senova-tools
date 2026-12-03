var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { InlineEdit } from "@/components/ui/inline-edit"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Inline Edit",
  description: "Click text to edit it in place: Enter saves, Escape cancels, async saves show a spinner and errors keep you editing.",
  category: "Inputs",
  tags: ["inline edit", "editable", "rename", "click to edit", "in place"],
  agent: "Use for renaming titles, labels and single values in dense UIs. Props: value/defaultValue, onSave (may return a promise; throw to keep editing), validate, aria-label (required), textClassName for typography, showActions, onBlurBehavior. Don't use for multi-field forms.",
} satisfies Meta

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

export default function Example() {
  return (
    <div className="w-full max-w-lg rounded-xl border bg-card p-6 shadow-xs">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Project</p>
      <InlineEdit
        aria-label="Project name"
        defaultValue="Halcyon onboarding revamp"
        textClassName="text-xl font-semibold leading-8 tracking-tight @md:text-2xl @md:leading-9"
        validate={(v) => (v.length < 3 ? "Name must be at least 3 characters." : null)}
        onSave={() => wait(600)}
        className="mt-1"
      />
      <dl className="mt-6 grid grid-cols-[110px_1fr] items-center gap-x-4 gap-y-3 text-sm">
        <dt className="text-muted-foreground">Owner</dt>
        <dd><InlineEdit aria-label="Owner" defaultValue="Priya Raman" /></dd>
        <dt className="text-muted-foreground">Budget</dt>
        <dd><InlineEdit aria-label="Budget" defaultValue="$48,000" showActions onBlurBehavior="cancel" validate={(v) => (/^\\$?[\\d,]+(\\.\\d+)?$/.test(v) ? null : "Enter an amount like $12,500")} /></dd>
        <dt className="text-muted-foreground">Slack channel</dt>
        <dd><InlineEdit aria-label="Slack channel" placeholder="Add a channel" /></dd>
        <dt className="text-muted-foreground">Status</dt>
        <dd><InlineEdit aria-label="Status" defaultValue="Locked by admin" isDisabled /></dd>
      </dl>
    </div>
  )
}
`;export{e as default};