var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Dialog, Heading, OverlayArrow, Popover as AriaPopover, type Placement } from "react-aria-components"
import { X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { popoverSurface } from "@/components/ui/popover"

export interface TourStep {
  /** The element to highlight: a ref, or a CSS selector such as "[data-tour=search]". */
  target: React.RefObject<HTMLElement | null> | string
  title: React.ReactNode
  description?: React.ReactNode
  placement?: Placement
  /** Extra space around the highlight, in px (default 6). */
  padding?: number
}

export interface TourProps {
  steps: TourStep[]
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  /** Called after the last step's "Done". */
  onFinish?: () => void
  /** Controlled step index. */
  step?: number
  onStepChange?: (step: number) => void
}

const resolve = (t: TourStep["target"]) => (typeof t === "string" ? (typeof document !== "undefined" ? document.querySelector<HTMLElement>(t) : null) : t.current)

/**
 * A product tour: dims the page, spotlights one element at a time and explains it in a popover with Back / Next / Skip.
 * Focus moves into each step; Escape or Skip ends the tour. Steps target refs or CSS selectors.
 */
export function Tour({ steps, isOpen, onOpenChange, onFinish, step: stepProp, onStepChange }: TourProps) {
  const [inner, setInner] = React.useState(0)
  const index = stepProp ?? inner
  const setIndex = (i: number) => {
    setInner(i)
    onStepChange?.(i)
  }
  const step = steps[index]
  const [rect, setRect] = React.useState<DOMRect | null>(null)
  const targetRef = React.useRef<HTMLElement | null>(null)

  React.useEffect(() => {
    if (!isOpen || !step) return
    const el = resolve(step.target)
    targetRef.current = el
    if (!el) return setRect(null)
    el.scrollIntoView({ block: "nearest", inline: "nearest" })
    const update = () => setRect(el.getBoundingClientRect())
    update()
    window.addEventListener("resize", update)
    window.addEventListener("scroll", update, true)
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => {
      window.removeEventListener("resize", update)
      window.removeEventListener("scroll", update, true)
      ro.disconnect()
    }
  }, [isOpen, step])

  // Steps remount their popover, so restore focus to whatever opened the tour ourselves.
  const returnFocus = React.useRef<HTMLElement | null>(null)
  React.useEffect(() => {
    if (isOpen) {
      returnFocus.current = document.activeElement as HTMLElement | null
      return
    }
    setInner(0)
    const el = returnFocus.current
    returnFocus.current = null
    if (el) requestAnimationFrame(() => el.focus())
  }, [isOpen])

  if (!isOpen || !step) return null
  const pad = step.padding ?? 6
  const last = index === steps.length - 1
  const close = () => onOpenChange(false)

  return (
    <>
      <div aria-hidden className="fixed inset-0 z-50 animate-fade-in">
        {rect ? (
          <div
            className="absolute rounded-xl ring-2 ring-primary/70 transition-[top,left,width,height] duration-300 ease-out-expo [box-shadow:0_0_0_9999px_color-mix(in_oklab,black_50%,transparent)]"
            style={{ top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }}
          />
        ) : (
          <div className="absolute inset-0 bg-black/50" />
        )}
      </div>
      {rect ? (
        <AriaPopover
          key={index}
          isOpen
          onOpenChange={(o) => !o && close()}
          triggerRef={targetRef}
          placement={step.placement ?? "bottom"}
          offset={pad + 12}
          shouldCloseOnInteractOutside={() => false}
          className={cn(popoverSurface, "z-50 w-80 p-4 text-sm")}
        >
          <OverlayArrow className="group">
            <svg width={14} height={14} viewBox="0 0 14 14" className="block fill-popover stroke-border group-data-[placement=bottom]:rotate-180 group-data-[placement=left]:-rotate-90 group-data-[placement=right]:rotate-90">
              <path d="M0 0 L7 7 L14 0" />
            </svg>
          </OverlayArrow>
          <Dialog aria-label={typeof step.title === "string" ? step.title : "Tour step"} className="outline-none">
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-medium tabular-nums text-primary">Step {index + 1} of {steps.length}</p>
              <button type="button" aria-label="Skip tour" onClick={close} className="-mr-1.5 -mt-1.5 rounded-md p-1 text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                <X className="size-4" />
              </button>
            </div>
            <Heading slot="title" className="mt-1 text-base font-semibold tracking-tight">{step.title}</Heading>
            {step.description ? <p className="mt-1.5 leading-relaxed text-muted-foreground">{step.description}</p> : null}
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex gap-1" aria-hidden>
                {steps.map((_, i) => (
                  <span key={i} className={cn("h-1.5 rounded-full transition-all duration-300", i === index ? "w-4 bg-primary" : "w-1.5 bg-muted-foreground/25")} />
                ))}
              </div>
              <div className="flex gap-2">
                {index > 0 ? <Button size="sm" variant="ghost" onPress={() => setIndex(index - 1)}>Back</Button> : <Button size="sm" variant="ghost" onPress={close}>Skip</Button>}
                <Button
                  size="sm"
                  autoFocus
                  onPress={() => {
                    if (last) {
                      close()
                      onFinish?.()
                    } else setIndex(index + 1)
                  }}
                >
                  {last ? "Done" : "Next"}
                </Button>
              </div>
            </div>
          </Dialog>
        </AriaPopover>
      ) : null}
    </>
  )
}
`;export{e as default};