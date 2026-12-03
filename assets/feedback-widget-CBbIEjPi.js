var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, DialogTrigger, Heading, RadioButton, RadioField, RadioGroup, TextArea, TextField } from "react-aria-components"
import { Camera, CheckCircle2, MessageSquare, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Popover } from "@/components/ui/popover"
import { Switch } from "@/components/ui/switch"
import { inputStyles } from "@/components/ui/field"

export interface FeedbackPayload {
  sentiment: number | null
  message: string
  includeScreenshot: boolean
  /** Page the feedback was sent from (location.pathname). */
  page: string
}

export interface FeedbackWidgetProps {
  /** Called on send. Return a promise to show a pending state; throw to keep the panel open. */
  onSubmit?: (feedback: FeedbackPayload) => void | Promise<unknown>
  /** Corner to sit in. Default "bottom-right". */
  placement?: "bottom-right" | "bottom-left"
  /** "fixed" floats over the viewport (default); "absolute" floats inside the nearest positioned parent. */
  strategy?: "fixed" | "absolute"
  /** Button label. Default "Feedback". */
  label?: string
  /** Offer the screenshot toggle. Default true. */
  allowScreenshot?: boolean
  /** Start with the panel open. */
  defaultOpen?: boolean
  className?: string
}

const SENTIMENTS = [
  { value: 1, emoji: "😞", label: "Terrible" },
  { value: 2, emoji: "😕", label: "Bad" },
  { value: 3, emoji: "😐", label: "Okay" },
  { value: 4, emoji: "🙂", label: "Good" },
  { value: 5, emoji: "🤩", label: "Amazing" },
]

/**
 * A floating "Feedback" button that opens a small panel: pick an emoji sentiment, write a note, optionally attach a
 * screenshot of the page, and send. Shows a sent state, then resets on close. Escape and outside click dismiss.
 * Use \`strategy="absolute"\` to keep it inside a container (previews, embedded apps).
 */
export function FeedbackWidget({ onSubmit, placement = "bottom-right", strategy = "fixed", label = "Feedback", allowScreenshot = true, defaultOpen = false, className }: FeedbackWidgetProps) {
  const [open, setOpen] = React.useState(defaultOpen)
  const [sentiment, setSentiment] = React.useState<number | null>(null)
  const [message, setMessage] = React.useState("")
  const [shot, setShot] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const [sent, setSent] = React.useState(false)

  const reset = () => { setSentiment(null); setMessage(""); setShot(false); setSent(false) }
  const onOpenChange = (o: boolean) => {
    setOpen(o)
    if (!o && sent) setTimeout(reset, 200)
  }
  const send = async () => {
    const payload = { sentiment, message: message.trim(), includeScreenshot: shot, page: typeof window === "undefined" ? "" : window.location.pathname }
    try {
      const r = onSubmit?.(payload)
      if (r instanceof Promise) { setPending(true); await r }
      setSent(true)
    } catch {
      // Keep the panel open with the draft so nothing is lost.
    } finally {
      setPending(false)
    }
  }
  const canSend = sentiment !== null || message.trim().length > 0

  return (
    <div className={cn(strategy === "fixed" ? "fixed" : "absolute", "bottom-4 z-40", placement === "bottom-right" ? "right-4" : "left-4", className)}>
      <DialogTrigger isOpen={open} onOpenChange={onOpenChange}>
        <AriaButton
          className={cn(
            "group inline-flex h-10 cursor-default items-center gap-2 rounded-full bg-foreground pl-3.5 pr-4 text-sm font-medium text-background shadow-lg outline-none",
            "transition-[transform,box-shadow] duration-200 ease-out-expo data-[hovered]:-translate-y-0.5 data-[hovered]:shadow-xl data-[pressed]:scale-95",
            "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[focus-visible]:ring-offset-2 data-[focus-visible]:ring-offset-background",
          )}
        >
          <MessageSquare className="size-4 transition-transform duration-300 group-data-[hovered]:-rotate-12" />
          {label}
        </AriaButton>
        <Popover placement={placement === "bottom-right" ? "top end" : "top start"} offset={10} className="w-80 p-0" aria-label="Send feedback">
          {sent ? (
            <div role="status" className="flex flex-col items-center gap-2 px-6 py-8 text-center animate-fade-in">
              <span className="flex size-11 items-center justify-center rounded-full bg-success/12 text-success animate-zoom-in"><CheckCircle2 className="size-6" /></span>
              <p className="font-semibold tracking-tight">Thanks, feedback sent</p>
              <p className="text-sm text-muted-foreground">We read every note. If you left an email on your account, we may follow up.</p>
              <Button size="sm" variant="ghost" className="mt-1" onPress={() => onOpenChange(false)}>Close</Button>
            </div>
          ) : (
            <div className="flex flex-col gap-4 p-4">
              <div className="flex items-center justify-between">
                <Heading slot="title" className="text-sm font-semibold tracking-tight">Share feedback</Heading>
                <AriaButton aria-label="Close" onPress={() => onOpenChange(false)} className="rounded-md p-1 text-muted-foreground outline-none data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                  <X className="size-4" />
                </AriaButton>
              </div>
              <RadioGroup aria-label="How was your experience?" orientation="horizontal" value={sentiment === null ? null : String(sentiment)} onChange={(v) => setSentiment(Number(v))} className="flex flex-col gap-2">
                <span className="text-xs text-muted-foreground">How was your experience?</span>
                <div className="flex justify-between gap-1">
                  {SENTIMENTS.map((s) => (
                    <RadioField key={s.value} value={String(s.value)} className="flex-1">
                      <RadioButton
                        className={cn(
                          "group/s flex h-11 w-full cursor-default flex-col items-center justify-center rounded-xl border border-transparent outline-none transition-[background-color,border-color,transform,filter] duration-150",
                          "grayscale-[0.7] data-[hovered]:bg-accent data-[hovered]:grayscale-0 data-[pressed]:scale-90",
                          "data-[selected]:border-primary/40 data-[selected]:bg-primary/10 data-[selected]:grayscale-0",
                          "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                        )}
                      >
                        <span className="text-2xl leading-none transition-transform duration-200 ease-spring group-data-[selected]/s:scale-125" aria-hidden>{s.emoji}</span>
                        <span className="sr-only">{s.label}</span>
                      </RadioButton>
                    </RadioField>
                  ))}
                </div>
                <span className="h-4 text-center text-xs font-medium text-primary">{SENTIMENTS.find((s) => s.value === sentiment)?.label ?? ""}</span>
              </RadioGroup>
              <TextField aria-label="Your feedback" value={message} onChange={setMessage} autoFocus>
                <TextArea rows={3} placeholder="What's working, what's broken, what's missing?" className={cn(inputStyles, "min-h-20 resize-none py-2")} />
              </TextField>
              {allowScreenshot ? (
                <div className="flex flex-col gap-2">
                  <Switch size="sm" isSelected={shot} onChange={setShot}>
                    <span className="inline-flex items-center gap-1.5"><Camera className="size-3.5 text-muted-foreground" />Include a screenshot of this page</span>
                  </Switch>
                  {shot ? (
                    <div aria-hidden className="flex h-16 gap-1.5 overflow-hidden rounded-lg border bg-muted/40 p-1.5 animate-fade-in">
                      <div className="w-1/4 rounded bg-muted" />
                      <div className="flex flex-1 flex-col gap-1">
                        <div className="h-2.5 w-2/3 rounded bg-muted" />
                        <div className="flex-1 rounded bg-gradient-to-br from-primary/15 to-primary/5" />
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
              <Button size="sm" onPress={() => void send()} isPending={pending} isDisabled={!canSend}>Send feedback</Button>
            </div>
          )}
        </Popover>
      </DialogTrigger>
    </div>
  )
}
`;export{e as default};