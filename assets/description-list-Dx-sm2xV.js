var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Check, Copy } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

type Layout = "horizontal" | "vertical" | "grid"
const LayoutContext = React.createContext<Layout>("horizontal")

export interface DescriptionListProps extends React.ComponentProps<"dl"> {
  /** horizontal: term left, value right (settings, detail panes). vertical: stacked. grid: tiles in columns. */
  layout?: Layout
  /** Columns for the grid layout. Default 3. */
  columns?: 2 | 3 | 4
  /** Wrap in a bordered card. */
  bordered?: boolean
}

const gridCols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }

/** Key/value pairs (\`<dl>\`) in horizontal, vertical or grid layout. Children are DescriptionItem. */
export function DescriptionList({ layout = "horizontal", columns = 3, bordered, className, ...props }: DescriptionListProps) {
  return (
    <LayoutContext.Provider value={layout}>
      <dl
        data-slot="description-list"
        className={cn(
          "text-sm",
          layout === "horizontal" && "divide-y",
          layout === "vertical" && "flex flex-col gap-4",
          layout === "grid" && cn("grid grid-cols-1 gap-px overflow-hidden rounded-xl border bg-border", gridCols[columns]),
          bordered && layout !== "grid" && "rounded-xl border bg-card px-4 shadow-xs",
          bordered && layout === "vertical" && "py-4",
          className,
        )}
        {...props}
      />
    </LayoutContext.Provider>
  )
}

export interface DescriptionItemProps extends Omit<React.ComponentProps<"div">, "children"> {
  term: React.ReactNode
  children: React.ReactNode
  /** Show a copy button. Copies \`copyValue\` or the text of \`children\`. */
  copyable?: boolean
  copyValue?: string
  /** Render the value in monospace (ids, keys, hashes). */
  mono?: boolean
}

/** One term/value pair. \`copyable\` adds a copy-to-clipboard button with confirmation. */
export function DescriptionItem({ term, children, copyable, copyValue, mono, className, ...props }: DescriptionItemProps) {
  const layout = React.useContext(LayoutContext)
  const valueRef = React.useRef<HTMLElement>(null)
  return (
    <div
      className={cn(
        layout === "horizontal" && "grid grid-cols-1 gap-1 py-3 sm:grid-cols-[minmax(8rem,1fr)_2fr] sm:gap-4",
        layout === "vertical" && "flex flex-col gap-1",
        layout === "grid" && "flex flex-col gap-1 bg-card p-4",
        className,
      )}
      {...props}
    >
      <dt className={cn("text-muted-foreground", layout === "grid" && "text-xs font-medium")}>{term}</dt>
      <dd className={cn("group flex min-w-0 items-center gap-1.5 text-foreground", layout === "grid" && "text-base font-medium", mono && "font-mono text-[13px]")}>
        <span ref={valueRef} className="min-w-0 truncate">{children}</span>
        {copyable ? <CopyButton getValue={() => copyValue ?? valueRef.current?.textContent ?? ""} /> : null}
      </dd>
    </div>
  )
}

/** Small icon button that copies text and shows a check for 1.5s. Exported for reuse in other read-only displays. */
export function CopyButton({ getValue, label = "Copy", className }: { getValue: () => string; label?: string; className?: string }) {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(t)
  }, [copied])
  return (
    <AriaButton
      aria-label={copied ? "Copied" : label}
      onPress={() => {
        navigator.clipboard?.writeText(getValue()).then(() => setCopied(true), () => setCopied(true))
      }}
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none transition-[opacity,background-color,color]",
        "opacity-60 data-[hovered]:bg-accent data-[hovered]:text-foreground data-[hovered]:opacity-100 data-[focus-visible]:opacity-100 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring group-hover:opacity-100",
        copied && "text-success opacity-100",
        className,
      )}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
    </AriaButton>
  )
}
`;export{e as default};