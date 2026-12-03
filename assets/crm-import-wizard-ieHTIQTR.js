var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, FileSpreadsheet, PartyPopper, Upload, X } from "@/components/ui/icons"
import { DropZone, FileTrigger, Text } from "react-aria-components"
import { Stepper } from "@/components/ui/stepper"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectItem } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, Radio } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Import wizard: CSV upload, mapping and review",
  description: "A four-step contact import: drop a CSV, map columns to CRM fields with sample values, review duplicates and errors, then a completion summary.",
  category: "CRM",
  tags: ["crm", "import", "csv", "wizard", "stepper", "field mapping", "onboarding"],
  agent: "Use for /import. Replace COLUMNS (parsed headers + sample values) and CRM_FIELDS; parse the real file in onDrop/onSelect. Steps are local state; run the import on Finish.",
  height: 780,
} satisfies Meta

const STEPS = [
  { title: "Upload", description: "CSV or Excel" },
  { title: "Map columns", description: "Match your fields" },
  { title: "Review", description: "Fix issues" },
  { title: "Done", description: "Import contacts" },
]

const CRM_FIELDS = ["First name", "Last name", "Full name", "Email", "Phone", "Company", "Street address", "City", "Service frequency", "Tags", "Notes"]

const COLUMNS = [
  { header: "Client Name", sample: ["Rachel Kim", "Marcus Bell", "Ana Souza"], guess: "Full name" },
  { header: "E-mail", sample: ["rachel.kim@gmail.com", "mbell@bellrowe.law", "ana.souza@outlook.com"], guess: "Email" },
  { header: "Mobile", sample: ["(512) 555-0198", "(512) 555-0117", "(737) 555-0144"], guess: "Phone" },
  { header: "Address", sample: ["1408 Rockcliff Rd", "200 Lavaca St #900", "2101 Elmont Dr"], guess: "Street address" },
  { header: "Freq", sample: ["biweekly", "3x week", "one-time"], guess: "Service frequency" },
  { header: "Gate code", sample: ["#4471", "—", "—"], guess: "" },
]

export default function CrmImportWizard() {
  const [step, setStep] = React.useState(1)
  const [file, setFile] = React.useState<{ name: string; size: string } | null>({ name: "jobber-clients-export.csv", size: "184 KB · 1,284 rows" })
  const [mapping, setMapping] = React.useState<Record<string, string>>(() => Object.fromEntries(COLUMNS.map((c) => [c.header, c.guess])))
  const [dupes, setDupes] = React.useState("merge")
  const [tagImport, setTagImport] = React.useState(true)
  const [progress, setProgress] = React.useState(0)

  React.useEffect(() => {
    if (step !== 3) return
    setProgress(0)
    const id = window.setInterval(() => setProgress((p) => (p >= 100 ? 100 : p + 7)), 90)
    return () => window.clearInterval(id)
  }, [step])

  const mappedCount = Object.values(mapping).filter(Boolean).length
  const accept = (name: string) => setFile({ name, size: "Ready to map" })
  const [closed, setClosed] = React.useState(false)

  if (closed) {
    return (
      <div className="flex min-h-[780px] items-start justify-center bg-muted/30 px-4 pt-32 text-foreground">
        <div className="max-w-sm animate-fade-in rounded-2xl border bg-card p-8 text-center shadow-xs">
          <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground"><FileSpreadsheet className="size-5" /></span>
          <h1 className="mt-4 text-lg font-semibold tracking-tight">Import closed</h1>
          <p className="mt-1 text-sm text-muted-foreground">{step === 3 ? "Your import keeps running. We’ll email you when it’s done." : "Nothing was imported."}</p>
          <Button className="mt-6 w-full" onPress={() => { setClosed(false); if (step === 3) return; setStep(0) }}>{step === 3 ? "Back to import" : "Start a new import"}</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[780px] bg-muted/30 px-4 py-8 text-foreground sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Import contacts</h1>
            <p className="text-sm text-muted-foreground">Bring your client list over from Jobber, Housecall Pro or a spreadsheet.</p>
          </div>
          {step === 3 ? (
            <Button variant="ghost" size="icon-sm" aria-label="Close" onPress={() => setClosed(true)}><X /></Button>
          ) : (
            <ConfirmPopover title="Cancel this import?" description="Your file and column mapping will be discarded." confirmLabel="Cancel import" cancelLabel="Keep going" placement="bottom end" onConfirm={() => setClosed(true)}>
              <Button variant="ghost" size="icon-sm" aria-label="Close"><X /></Button>
            </ConfirmPopover>
          )}
        </div>

        <div className="overflow-x-auto rounded-t-2xl border border-b-0 bg-card px-4 py-5 sm:px-8">
          <Stepper steps={STEPS} currentStep={step} onStepChange={(i) => step < 3 && setStep(i)} size="sm" className="min-w-[520px]" />
        </div>

        <div className="rounded-b-2xl border bg-card shadow-sm">
          <div className="min-h-[420px] p-4 sm:p-8">
            {step === 0 ? (
              <div className="flex flex-col gap-4">
                <DropZone
                  onDrop={(e) => { const f = e.items.find((i) => i.kind === "file"); if (f && "name" in f) accept(f.name) }}
                  className="group flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-14 text-center outline-none transition-colors data-[drop-target]:border-primary data-[drop-target]:bg-primary/5 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><Upload className="size-5" /></span>
                  <Text slot="label" className="text-base font-medium">Drop your CSV here</Text>
                  <p className="text-sm text-muted-foreground">Up to 50,000 rows · .csv, .xlsx</p>
                  <FileTrigger acceptedFileTypes={[".csv", ".xlsx"]} onSelect={(files) => { const f = files?.[0]; if (f) accept(f.name) }}>
                    <Button variant="outline" size="sm">Browse files</Button>
                  </FileTrigger>
                </DropZone>
                {file ? (
                  <div className="flex items-center gap-3 rounded-xl border p-3">
                    <span className="flex size-10 items-center justify-center rounded-lg bg-success/12 text-success"><FileSpreadsheet className="size-5" /></span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{file.name}</div>
                      <div className="text-xs text-muted-foreground">{file.size}</div>
                    </div>
                    <Button variant="ghost" size="icon-sm" aria-label="Remove file" onPress={() => setFile(null)}><X /></Button>
                  </div>
                ) : null}
              </div>
            ) : step === 1 ? (
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-muted-foreground">We matched <b className="font-medium text-foreground">{mappedCount} of {COLUMNS.length}</b> columns. Unmapped columns are skipped.</p>
                  <Badge variant="soft">{file?.name}</Badge>
                </div>
                <div className="overflow-x-auto rounded-xl border">
                  <table className="w-full min-w-[600px] text-sm">
                    <thead className="bg-muted/40 text-left text-xs text-muted-foreground">
                      <tr><th className="px-4 py-2.5 font-medium">Column in file</th><th className="px-4 py-2.5 font-medium">Sample values</th><th className="w-56 px-4 py-2.5 font-medium">CRM field</th></tr>
                    </thead>
                    <tbody className="divide-y">
                      {COLUMNS.map((c) => (
                        <tr key={c.header} className={cn(!mapping[c.header] && "bg-muted/20")}>
                          <td className="px-4 py-3 font-medium">
                            <span className="inline-flex items-center gap-2">
                              {mapping[c.header] ? <CheckCircle2 className="size-4 text-success" /> : <span className="size-4 rounded-full border border-dashed" />}
                              {c.header}
                            </span>
                          </td>
                          <td className="max-w-56 px-4 py-3"><div className="min-w-32 break-words text-muted-foreground">{c.sample.join(", ")}</div></td>
                          <td className="px-4 py-2">
                            <Select aria-label={\`Map \${c.header}\`} placeholder="Don't import" selectedKey={mapping[c.header] || null} onSelectionChange={(k) => setMapping((m) => ({ ...m, [c.header]: k ? String(k) : "" }))}>
                              {CRM_FIELDS.map((f) => <SelectItem key={f} id={f}>{f}</SelectItem>)}
                            </Select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : step === 2 ? (
              <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_260px]">
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-3 gap-3">
                    {[{ l: "New contacts", v: "1,198", c: "text-success" }, { l: "Duplicates", v: "71", c: "text-warning" }, { l: "Errors", v: "15", c: "text-destructive" }].map((s) => (
                      <div key={s.l} className="rounded-xl border p-3">
                        <div className={cn("text-2xl font-semibold tabular-nums tracking-tight", s.c)}>{s.v}</div>
                        <div className="text-xs text-muted-foreground">{s.l}</div>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border">
                    <div className="flex items-center gap-2 border-b px-4 py-2.5 text-sm font-medium"><AlertTriangle className="size-4 text-destructive" /> Rows with errors</div>
                    <ul className="divide-y text-sm">
                      {[["Row 48", "Liam O'Neil", "Email is missing an @"], ["Row 211", "Bianca Ferreira", "Phone has 9 digits"], ["Row 902", "—", "No name or email"]].map(([r, n, e]) => (
                        <li key={r} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5">
                          <span className="w-16 font-mono text-xs text-muted-foreground">{r}</span>
                          <span className="font-medium">{n}</span>
                          <span className="text-destructive">{e}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="border-t px-4 py-2 text-xs text-muted-foreground">+12 more rows will be skipped. Download the error file to fix them later.</div>
                  </div>
                </div>
                <div className="flex flex-col gap-5">
                  <RadioGroup label="When a contact already exists" value={dupes} onChange={setDupes}>
                    <Radio value="merge" description="Fill empty fields, keep existing values">Merge</Radio>
                    <Radio value="overwrite" description="Replace with values from the file">Overwrite</Radio>
                    <Radio value="skip">Skip duplicates</Radio>
                  </RadioGroup>
                  <Checkbox isSelected={tagImport} onChange={setTagImport} description="Makes it easy to undo or segment later">Tag as “Imported Nov 2026”</Checkbox>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center py-8 text-center">
                {progress < 100 ? (
                  <>
                    <h2 className="text-lg font-semibold tracking-tight">Importing 1,269 contacts…</h2>
                    <Progress aria-label="Import progress" value={progress} className="mt-6 max-w-md" tone="gradient" />
                    <p className="mt-3 text-sm text-muted-foreground">You can close this window — we’ll email you when it’s finished.</p>
                  </>
                ) : (
                  <div className="animate-zoom-in">
                    <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-success/12 text-success"><PartyPopper className="size-8" /></span>
                    <h2 className="mt-4 text-xl font-semibold tracking-tight">1,269 contacts imported</h2>
                    <p className="mt-1 text-sm text-muted-foreground">1,198 created · 71 merged · 15 skipped</p>
                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                      <Button variant="outline">Download error file</Button>
                      <Button>View contacts</Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {step < 3 ? (
            <div className="flex items-center justify-between border-t px-4 py-3 sm:px-8">
              <Button variant="ghost" isDisabled={step === 0} onPress={() => setStep((s) => s - 1)}><ArrowLeft /> Back</Button>
              <span className="hidden text-xs text-muted-foreground sm:block">Step {step + 1} of {STEPS.length}</span>
              <Button isDisabled={step === 0 && !file} onPress={() => setStep((s) => s + 1)}>
                {step === 2 ? "Import 1,269 contacts" : "Continue"} <ArrowRight />
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
`;export{e as default};