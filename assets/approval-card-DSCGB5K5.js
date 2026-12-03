var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Select, SelectValue, TextArea, TextField } from "react-aria-components"
import { Check, ChevronDown, ChevronRight, ShieldAlert, ShieldCheck, Undo2, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { inputStyles } from "@/components/ui/field"
import { ListBox, ListBoxItem } from "@/components/ui/list-box"
import { PopoverSurface } from "@/components/ui/popover"

export type ApprovalRisk = "low" | "medium" | "high"

export interface ApprovalParam {
  label: string
  value: string
  /** Show in monospace (paths, ids, commands). */
  mono?: boolean
  /** Long values (an email body) are clamped with a Show more toggle. */
  long?: boolean
}

export interface RememberOption {
  id: string
  label: string
}

export type ApprovalDecision =
  | { type: "allow-once" }
  | { type: "always"; scope: string }
  | { type: "deny"; instruction?: string }

export interface ApprovalCardProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** Headline naming the action and the exact thing acted on, e.g. "Send an email to dana@northwind.io". */
  title: React.ReactNode
  /** Where it happens, e.g. "Mail · work account". */
  place?: React.ReactNode
  /** Icon for the tool or app. */
  icon?: React.ReactNode
  risk?: ApprovalRisk
  /** Why the agent wants to do this, in its own words. */
  reason?: React.ReactNode
  /** The exact fields the tool will send. */
  params?: ApprovalParam[]
  /** Scopes for "Always allow". The first is the default. */
  rememberOptions?: RememberOption[]
  onDecision?: (decision: ApprovalDecision) => void
  /** Once decided, show this receipt instead of the buttons. Uncontrolled when omitted. */
  decision?: ApprovalDecision | null
  /** Lets the person change their mind from the receipt. */
  onUndo?: () => void
}

const riskStyles: Record<ApprovalRisk, { label: string; chip: string; edge: string }> = {
  low: { label: "Low risk", chip: "bg-success/10 text-success", edge: "from-success/60" },
  medium: { label: "Needs a look", chip: "bg-warning/15 text-warning-foreground dark:text-warning", edge: "from-warning/70" },
  high: { label: "High risk", chip: "bg-destructive/10 text-destructive", edge: "from-destructive/70" },
}

const DEFAULT_REMEMBER: RememberOption[] = [
  { id: "chat", label: "in this chat" },
  { id: "project", label: "in this project" },
  { id: "always", label: "everywhere" },
]

const PREVIEW_CHARS = 90

function ParamValue({ p }: { p: ApprovalParam }) {
  const [open, setOpen] = React.useState(false)
  if (!p.long) return <span className={cn("break-words", p.mono && "font-mono text-[12.5px]")}>{p.value}</span>
  // The collapsed preview is cut in text (not clamped with CSS), so hidden lines never sit under "Show all" in narrow cards.
  const flat = p.value.replace(/\\s+/g, " ").trim()
  const preview = flat.length > PREVIEW_CHARS ? \`\${flat.slice(0, flat.lastIndexOf(" ", PREVIEW_CHARS) > 40 ? flat.lastIndexOf(" ", PREVIEW_CHARS) : PREVIEW_CHARS).trimEnd()}…\` : flat
  return (
    <span className="flex min-w-0 flex-col items-start gap-1">
      <span className={cn("min-w-0 break-words", open && "whitespace-pre-wrap", p.mono && "font-mono text-[12.5px]")}>{open ? p.value : preview}</span>
      <AriaButton onPress={() => setOpen((o) => !o)} className="cursor-default rounded text-xs font-medium text-muted-foreground outline-none data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
        {open ? "Show less" : "Show all"}
      </AriaButton>
    </span>
  )
}

/**
 * The card an agent shows before acting: a headline naming the action and target, where it happens, a risk tint,
 * the exact parameters, and Allow once / Always allow (with a remember scope) / Deny with an optional instruction
 * that goes back to the agent. After a choice it collapses to a receipt with Undo.
 */
export function ApprovalCard({
  title, place, icon, risk = "medium", reason, params, rememberOptions = DEFAULT_REMEMBER, onDecision, decision, onUndo, className, ...props
}: ApprovalCardProps) {
  const [internal, setInternal] = React.useState<ApprovalDecision | null>(null)
  const current = decision !== undefined ? decision : internal
  const [scope, setScope] = React.useState(rememberOptions[0]?.id ?? "chat")
  const [denying, setDenying] = React.useState(false)
  const [instruction, setInstruction] = React.useState("")
  const r = riskStyles[risk]
  const titleId = React.useId()

  const decide = (d: ApprovalDecision) => {
    if (decision === undefined) setInternal(d)
    setDenying(false)
    onDecision?.(d)
  }

  if (current) {
    const allowed = current.type !== "deny"
    const scopeLabel = current.type === "always" ? rememberOptions.find((o) => o.id === current.scope)?.label : undefined
    return (
      <div data-slot="approval-card" role="status" className={cn("flex w-full animate-fade-in items-center gap-3 rounded-xl border bg-card px-3.5 py-2.5 text-sm", className)} {...props}>
        <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full [&_svg]:size-3.5", allowed ? "bg-success/12 text-success" : "bg-muted text-muted-foreground")}>
          {allowed ? <Check strokeWidth={2.5} /> : <X strokeWidth={2.5} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{title}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {current.type === "allow-once" ? "Allowed once" : current.type === "always" ? \`Always allowed \${scopeLabel ?? ""}\` : current.instruction ? \`Denied · “\${current.instruction}”\` : "Denied"}
          </span>
        </span>
        {onUndo || decision === undefined ? (
          <Button size="xs" variant="ghost" onPress={() => { if (decision === undefined) setInternal(null); onUndo?.() }}>
            <Undo2 /> Undo
          </Button>
        ) : null}
      </div>
    )
  }

  return (
    <div
      data-slot="approval-card"
      role="group"
      aria-labelledby={titleId}
      className={cn("relative w-full overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-md", className)}
      {...props}
    >
      <span aria-hidden className={cn("absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r to-transparent", r.edge)} />
      <div className="flex items-start gap-3 p-4 pb-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-background shadow-xs [&_svg]:size-5">
          {icon ?? (risk === "high" ? <ShieldAlert /> : <ShieldCheck />)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-muted-foreground">Agent wants to</p>
          <h3 id={titleId} className="mt-0.5 text-[15px] font-semibold leading-snug tracking-tight">{title}</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {place ? <span className="inline-flex h-5 items-center rounded-full border bg-background px-2 text-[11px] font-medium text-muted-foreground">{place}</span> : null}
            <span className={cn("inline-flex h-5 items-center rounded-full px-2 text-[11px] font-medium", r.chip)}>{r.label}</span>
          </div>
        </div>
      </div>
      {reason ? <p className="px-4 pb-3 text-sm leading-relaxed text-muted-foreground">{reason}</p> : null}
      {params?.length ? (
        <dl className="mx-4 mb-4 grid grid-cols-[minmax(4.5rem,auto)_1fr] gap-x-4 gap-y-2 rounded-xl border bg-muted/35 px-3.5 py-3 text-[13px]">
          {params.map((p) => (
            <React.Fragment key={p.label}>
              <dt className="pt-px text-muted-foreground">{p.label}</dt>
              <dd className="min-w-0 text-foreground"><ParamValue p={p} /></dd>
            </React.Fragment>
          ))}
        </dl>
      ) : null}

      {denying ? (
        <div className="animate-slide-in-top border-t bg-muted/25 p-4">
          <TextField value={instruction} onChange={setInstruction} aria-label="What should the agent do instead?" autoFocus className="flex flex-col gap-2">
            <TextArea
              rows={2}
              placeholder="Optional: tell the agent what to do instead, e.g. “Draft it, don't send”"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); decide({ type: "deny", instruction: instruction.trim() || undefined }) }
                if (e.key === "Escape") setDenying(false)
              }}
              className={cn(inputStyles, "h-auto resize-none py-2 leading-5")}
            />
          </TextField>
          <div className="mt-3 flex items-center justify-end gap-2">
            <Button size="sm" variant="ghost" onPress={() => setDenying(false)}>Back</Button>
            <Button size="sm" variant="destructive" onPress={() => decide({ type: "deny", instruction: instruction.trim() || undefined })}>
              {instruction.trim() ? "Deny and send" : "Deny"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-end gap-2 border-t bg-muted/25 px-4 py-3">
          <Button size="sm" variant="ghost" onPress={() => setDenying(true)} className="mr-auto px-2.5 text-muted-foreground data-[hovered]:text-foreground">
            Deny <ChevronRight className="-ml-1 opacity-60" />
          </Button>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <div className="flex h-8 items-center rounded-md border bg-background shadow-xs">
              <AriaButton
                onPress={() => decide({ type: "always", scope })}
                className="h-full cursor-default rounded-l-md px-3 text-sm font-medium outline-none transition-colors data-[hovered]:bg-accent data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring"
              >
                Always allow
              </AriaButton>
              <Select aria-label="Remember this choice" selectedKey={scope} onSelectionChange={(k) => k != null && setScope(String(k))} className="h-full">
                <AriaButton className="flex h-full cursor-default items-center gap-1 rounded-r-md border-l px-2 text-xs text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring">
                  <SelectValue className="max-w-28 truncate" />
                  <ChevronDown aria-hidden className="size-3" />
                </AriaButton>
                <PopoverSurface placement="top end" className="min-w-44">
                  <ListBox items={rememberOptions}>
                    {(o) => <ListBoxItem id={o.id}>{o.label}</ListBoxItem>}
                  </ListBox>
                </PopoverSurface>
              </Select>
            </div>
            <Button size="sm" onPress={() => decide({ type: "allow-once" })}>Allow once</Button>
          </div>
        </div>
      )}
    </div>
  )
}
`;export{e as default};