var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, composeRenderProps, type ButtonProps as AriaButtonProps } from "react-aria-components"
import { ArrowUp } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface BackToTopProps extends Omit<AriaButtonProps, "children"> {
  /** Scroll container to watch. Omit to use the window. */
  target?: React.RefObject<HTMLElement | null>
  /** Show after scrolling this many px. Default 320. */
  threshold?: number
  /** "fixed" (default) pins to the viewport; "absolute" pins inside the nearest positioned parent, e.g. a scrollable card. */
  position?: "fixed" | "absolute"
  /** Draw a ring that fills with reading progress. Default true. */
  showProgress?: boolean
  /** Accessible label. Default "Back to top". */
  label?: string
}

/**
 * A floating button that appears after the user scrolls down and smoothly returns them to the top (window or a container ref).
 * Moves focus to the top of the container afterwards for keyboard users.
 */
export function BackToTop({ target, threshold = 320, position = "fixed", showProgress = true, label = "Back to top", className, onPress, ...props }: BackToTopProps) {
  const [visible, setVisible] = React.useState(false)
  const [progress, setProgress] = React.useState(0)

  React.useEffect(() => {
    const el = target?.current
    const read = () => {
      const top = el ? el.scrollTop : window.scrollY
      const max = el ? el.scrollHeight - el.clientHeight : document.documentElement.scrollHeight - window.innerHeight
      setVisible(top > threshold)
      setProgress(max > 0 ? Math.min(1, top / max) : 0)
    }
    read()
    const src: HTMLElement | Window = el ?? window
    src.addEventListener("scroll", read, { passive: true })
    return () => src.removeEventListener("scroll", read)
  }, [target, threshold])

  const r = 19
  const circ = 2 * Math.PI * r
  return (
    <AriaButton
      aria-label={label}
      {...props}
      aria-hidden={!visible || undefined}
      excludeFromTabOrder={!visible}
      onPress={(e) => {
        onPress?.(e)
        const el = target?.current
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ;(el ?? window).scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })
        const focusTarget = el ?? document.body
        if (el && !el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1")
        focusTarget.focus({ preventScroll: true })
      }}
      className={composeRenderProps(className, (c) =>
        cn(
          position === "fixed" ? "fixed" : "absolute",
          "bottom-6 right-6 z-40 flex size-11 items-center justify-center rounded-full border bg-background/90 text-foreground shadow-lg backdrop-blur outline-none",
          "transition-[opacity,translate,scale,background-color] duration-300 ease-out-expo",
          "data-[hovered]:bg-accent data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
          visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
          c,
        ),
      )}
    >
      {showProgress ? (
        <svg aria-hidden viewBox="0 0 44 44" className="absolute inset-0 size-full -rotate-90">
          <circle cx="22" cy="22" r={r} fill="none" strokeWidth="2" className="stroke-primary transition-[stroke-dashoffset] duration-150" strokeDasharray={circ} strokeDashoffset={circ * (1 - progress)} strokeLinecap="round" />
        </svg>
      ) : null}
      <ArrowUp aria-hidden className="size-4" />
    </AriaButton>
  )
}
`;export{e as default};