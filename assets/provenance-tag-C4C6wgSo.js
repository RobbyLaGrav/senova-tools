var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Focusable } from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { Settings } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Avatar } from "@/components/ui/avatar"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"

export type ProvenanceKind = "person" | "assistant" | "integration" | "system"

export interface AssistantMarkProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** Diameter in px (default 18). */
  size?: number
  /** Accessible name (default "Assistant"). */
  label?: string
}

/** The assistant's mark: a filled info-coloured disc with a spark, so AI work never reads as a person. */
export function AssistantMark({ size = 18, label = "Assistant", className, style, ...props }: AssistantMarkProps) {
  return (
    <span
      role="img"
      aria-label={label}
      data-slot="assistant-mark"
      style={{ width: size, height: size, ...style }}
      className={cn("grid shrink-0 place-items-center rounded-full bg-info text-info-foreground", className)}
      {...props}
    >
      <svg viewBox="0 0 16 16" width={size * 0.55} height={size * 0.55} aria-hidden>
        <path d="M8 1.5 9.6 6.4 14.5 8 9.6 9.6 8 14.5 6.4 9.6 1.5 8 6.4 6.4Z" fill="currentColor" />
      </svg>
    </span>
  )
}

export const provenanceTagVariants = cva(
  "inline-flex max-w-full min-w-0 items-center whitespace-nowrap rounded-full outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring focus-visible:ring-[3px] focus-visible:ring-ring",
  {
    variants: {
      size: { sm: "gap-1.5 text-xs", md: "gap-2 text-sm" },
      appearance: { inline: "", chip: "border bg-card py-0.5 pl-0.5 pr-2.5 shadow-xs" },
    },
    compoundVariants: [{ appearance: "chip", size: "md", className: "pr-3" }],
    defaultVariants: { size: "sm", appearance: "inline" },
  },
)

const KIND_LABEL: Record<ProvenanceKind, string> = { person: "Person", assistant: "Assistant (AI)", integration: "Integration", system: "System" }

export interface ProvenanceTagProps extends Omit<React.ComponentProps<"span">, "children">, VariantProps<typeof provenanceTagVariants> {
  /** Who did it: a person, the assistant, an integration (a sync or connected app) or the system itself. */
  kind: ProvenanceKind
  /** "Dana Ortiz", "Assistant", "QuickBooks sync", "Senova". */
  name: string
  /** Photo for a person (falls back to initials). */
  avatarSrc?: string
  /** Icon for an integration or system entry. */
  icon?: React.ReactNode
  /** How it happened, e.g. "Gmail", "rule: overdue > 14 days". Shown as "via …". */
  via?: string
  /** Short timestamp shown in the tag, e.g. "08:12" or "2h ago". */
  at?: string
  /** Machine-readable time (ISO) for the <time> element. */
  dateTime?: string
  /** Full provenance for the tooltip. Built from kind, name, via and time when omitted. */
  detail?: React.ReactNode
  /** Show the tooltip on hover and focus (default true). */
  tooltip?: boolean
  /** Hide the timestamp in the tag (it still shows in the tooltip). */
  hideTime?: boolean
}

/** Plain-text description of a provenance, e.g. "Assistant (AI): Assistant, via Gmail, at 08:12". */
export function provenanceLabel({ kind, name, via, at }: Pick<ProvenanceTagProps, "kind" | "name" | "via" | "at">) {
  return [\`\${KIND_LABEL[kind]}: \${name}\`, via && \`via \${via}\`, at && \`at \${at}\`].filter(Boolean).join(", ")
}

function Mark({ kind, name, avatarSrc, icon, size }: Pick<ProvenanceTagProps, "kind" | "name" | "avatarSrc" | "icon"> & { size: "sm" | "md" }) {
  const px = size === "sm" ? 18 : 22
  if (kind === "person") return <Avatar name={name} src={avatarSrc} size="xs" className="[&>span]:size-[var(--pt-mark)] [&>span]:text-[9px]" style={{ "--pt-mark": \`\${px}px\` } as React.CSSProperties} />
  if (kind === "assistant") return <AssistantMark size={px} label={\`\${name} (AI)\`} />
  return (
    <span
      aria-hidden
      style={{ width: px, height: px }}
      className={cn(
        "grid shrink-0 place-items-center rounded-[5px] border [&_svg]:size-[62%]",
        kind === "integration" ? "bg-background text-foreground/80" : "border-dashed bg-muted text-muted-foreground",
      )}
    >
      {icon ?? <Settings />}
    </span>
  )
}

/**
 * Says who did something and how: a person (avatar), the assistant (info mark, never an avatar), an integration or the system,
 * with optional "via" and time. Hover or focus shows the full provenance; pass \`detail\` to replace the generated text.
 */
export function ProvenanceTag({ kind, name, avatarSrc, icon, via, at, dateTime, detail, tooltip = true, hideTime, size, appearance, className, ...props }: ProvenanceTagProps) {
  const s = size ?? "sm"
  const label = provenanceLabel({ kind, name, via, at })
  const tag = (
    <span
      data-slot="provenance-tag"
      data-kind={kind}
      role="img"
      aria-label={label}
      tabIndex={tooltip ? 0 : undefined}
      className={cn(provenanceTagVariants({ size: s, appearance }), className)}
      {...props}
    >
      <Mark kind={kind} name={name} avatarSrc={avatarSrc} icon={icon} size={s} />
      <span className={cn("min-w-0 truncate font-medium", kind === "assistant" ? "text-info" : kind === "system" ? "text-muted-foreground" : "text-foreground")}>{name}</span>
      {via ? <span className="min-w-0 shrink-[4] truncate text-muted-foreground">via {via}</span> : null}
      {at && !hideTime ? (
        <>
          <span aria-hidden className="text-muted-foreground/60">·</span>
          <time dateTime={dateTime} className="shrink-0 tabular-nums text-muted-foreground">{at}</time>
        </>
      ) : null}
    </span>
  )
  if (!tooltip) return tag
  return (
    <TooltipTrigger delay={300}>
      <Focusable>{tag}</Focusable>
      <Tooltip placement="top">
        {detail ?? (
          <span className="flex flex-col gap-0.5 py-0.5">
            <span className="text-[10.5px] font-medium uppercase tracking-wide opacity-60">{KIND_LABEL[kind]}</span>
            <span>{name}{via ? <span className="opacity-70"> via {via}</span> : null}</span>
            {dateTime || at ? <span className="tabular-nums opacity-70">{dateTime ? formatWhen(dateTime) : at}</span> : null}
          </span>
        )}
      </Tooltip>
    </TooltipTrigger>
  )
}

function formatWhen(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
}
`;export{e as default};