var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Download, RotateCcw } from "@/components/ui/icons"
import { Result } from "@/components/ui/result"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Result",
  description: "Outcome panel for the end of a flow: layered status icon, title, description, a details slot and next-step actions.",
  category: "Feedback",
  tags: ["result", "success", "error", "confirmation", "outcome", "status page", "receipt"],
  agent: "Use after payments, imports, deploys or form submissions. \`status\` success/error/warning/info/pending, \`title\`, \`description\`, children for details (receipt rows, error list), \`actions\` for next steps. variant='card' adds a surface. For an empty list use EmptyState.",
} satisfies Meta

export default function Example() {
  const [retrying, setRetrying] = React.useState(false)
  const [fixed, setFixed] = React.useState(false)
  const retry = () => {
    setRetrying(true)
    window.setTimeout(() => {
      setRetrying(false)
      setFixed(true)
      toast.success("Import complete", { description: "2,480 contacts imported." })
    }, 1300)
  }
  return (
    <div className="grid w-[860px] max-w-full grid-cols-1 gap-5 @xl:grid-cols-2">
      <Result
        variant="card"
        status="success"
        title="Payment received"
        description="We emailed a receipt to billing@northwind.com. Your Scale plan is active."
        actions={
          <>
            <Button onPress={() => toast.info("Opening your dashboard", { description: "Scale plan features are ready to use." })}>Go to dashboard</Button>
            <Button variant="outline" onPress={() => toast.success("INV-2093.pdf downloaded", { description: "$1,890.00 · Scale, annual" })}><Download /> Invoice</Button>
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
        status={fixed ? "success" : "error"}
        title={fixed ? "Import complete" : "Import failed"}
        description={fixed ? "All 2,480 rows were imported after the fixes. Your contacts are ready." : "3 of 2,480 rows couldn't be imported. Nothing was changed. Fix the rows and try again."}
        actions={
          fixed ? (
            <Button variant="outline" onPress={() => setFixed(false)}><RotateCcw /> Replay demo</Button>
          ) : (
            <>
              <Button isPending={retrying} onPress={retry}><RotateCcw /> Try again</Button>
              <Button variant="ghost" onPress={() => toast.success("import-errors.csv downloaded", { description: "3 rows with the reason for each." })}>Download error report</Button>
            </>
          )
        }
      >
        {fixed ? null : <ul className="space-y-1.5 rounded-lg bg-destructive/[0.06] px-3 py-2.5 font-mono text-xs text-destructive">
          <li>Row 214 · email “maya@” is not valid</li>
          <li>Row 902 · company is required</li>
          <li>Row 1,337 · duplicate id cus_8f2k</li>
        </ul>}
      </Result>
      <Toaster />
    </div>
  )
}
`;export{e as default};