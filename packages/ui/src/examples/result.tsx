// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Download, RotateCcw } from "@/components/ui/icons"
import { Result } from "@/components/ui/result"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Result",
  description: "Outcome panel for the end of a flow: layered status icon, title, description, a details slot and next-step actions.",
  category: "Feedback",
  tags: ["result", "success", "error", "confirmation", "outcome", "status page", "receipt"],
  agent: "Use after payments, imports, deploys or form submissions. `status` success/error/warning/info/pending, `title`, `description`, children for details (receipt rows, error list), `actions` for next steps. variant='card' adds a surface. For an empty list use EmptyState.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-[860px] max-w-full grid-cols-2 gap-5">
      <Result
        variant="card"
        status="success"
        title="Payment received"
        description="We emailed a receipt to billing@northwind.com. Your Scale plan is active."
        actions={
          <>
            <Button>Go to dashboard</Button>
            <Button variant="outline"><Download /> Invoice</Button>
          </>
        }
      >
        <dl className="divide-y rounded-lg border text-sm">
          {[
            ["Amount", "$1,890.00"],
            ["Plan", "Scale · annual"],
            ["Reference", "INV-2093"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between px-3 py-2">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="font-medium tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </Result>
      <Result
        variant="card"
        status="error"
        title="Import failed"
        description="3 of 2,480 rows couldn't be imported. Nothing was changed. Fix the rows and try again."
        actions={
          <>
            <Button><RotateCcw /> Try again</Button>
            <Button variant="ghost">Download error report</Button>
          </>
        }
      >
        <ul className="space-y-1.5 rounded-lg bg-destructive/[0.06] px-3 py-2.5 font-mono text-xs text-destructive">
          <li>Row 214 · email “maya@” is not valid</li>
          <li>Row 902 · company is required</li>
          <li>Row 1,337 · duplicate id cus_8f2k</li>
        </ul>
      </Result>
    </div>
  )
}
