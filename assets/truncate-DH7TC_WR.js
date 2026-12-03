var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { ChevronDown } from "@/components/ui/icons"
import { useControllableState } from "@/hooks/use-controllable-state"
import { cn } from "@/lib/utils"

export interface TruncateProps extends Omit<React.ComponentProps<"div">, "children"> {
  children: React.ReactNode
  /** Number of visible lines before clamping. Default 3. */
  lines?: number
  /** Show a "Show more" / "Show less" toggle when the text overflows. Default true. */
  expandable?: boolean
  expanded?: boolean
  defaultExpanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  moreLabel?: string
  lessLabel?: string
}

function textOf(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children)
  return ""
}

/**
 * Clamps text to N lines with an ellipsis. Detects real overflow, exposes the full text as a native tooltip,
 * and adds an accessible "Show more" toggle that animates the height. \`lines={1}\` for single-line truncation.
 */
export function Truncate({
  children, lines = 3, expandable = true, expanded: expandedProp, defaultExpanded = false, onExpandedChange,
  moreLabel = "Show more", lessLabel = "Show less", className, ...props
}: TruncateProps) {
  const [expanded, setExpanded] = useControllableState({ value: expandedProp, defaultValue: defaultExpanded, onChange: onExpandedChange })
  const [overflows, setOverflows] = React.useState(false)
  const textRef = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  const full = textOf(children)

  React.useLayoutEffect(() => {
    const el = textRef.current
    if (!el) return
    const check = () => {
      if (expanded) return
      setOverflows(el.scrollHeight - el.clientHeight > 1 || el.scrollWidth - el.clientWidth > 1)
    }
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [expanded, lines, children])

  const toggle = () => {
    const el = textRef.current
    const next = !expanded
    if (el && typeof el.animate === "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const from = el.getBoundingClientRect().height
      setExpanded(next)
      requestAnimationFrame(() => {
        const to = el.getBoundingClientRect().height
        el.animate([{ height: \`\${from}px\`, overflow: "hidden" }, { height: \`\${to}px\`, overflow: "hidden" }], { duration: 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)" })
      })
    } else setExpanded(next)
  }

  const clamped = !expanded
  return (
    <div data-slot="truncate" className={cn("text-[15px] leading-7 text-foreground/90", className)} {...props}>
      <div
        ref={textRef}
        id={id}
        title={clamped && overflows && full ? full : undefined}
        className={cn(clamped && lines === 1 && "truncate")}
        style={clamped && lines > 1 ? { display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: lines, overflow: "hidden" } : undefined}
      >
        {children}
      </div>
      {expandable && (overflows || expanded) ? (
        <AriaButton
          aria-expanded={expanded}
          aria-controls={id}
          onPress={toggle}
          className="group mt-1.5 inline-flex cursor-default items-center gap-1 rounded-md text-sm font-medium text-primary outline-none transition-colors data-[hovered]:text-primary/80 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
        >
          {expanded ? lessLabel : moreLabel}
          <ChevronDown aria-hidden className={cn("size-3.5 transition-transform duration-300 ease-out-expo", expanded && "rotate-180")} />
        </AriaButton>
      ) : null}
    </div>
  )
}
`;export{e as default};