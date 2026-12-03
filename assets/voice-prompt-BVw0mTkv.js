var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Mic } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface VoicePromptChoice {
  id: string
  label: React.ReactNode
  /** "primary" for the main answer. */
  tone?: "primary" | "default"
}

export interface VoicePromptProps extends Omit<React.ComponentProps<"div">, "children" | "onSelect"> {
  /** What's being asked, as it would be spoken: "Send 'Running 10 minutes late' to Dana?". */
  question: React.ReactNode
  /** Smaller line under the question, e.g. who or where. */
  detail?: React.ReactNode
  /** Two or three big answers. Keep them one or two words. */
  choices: VoicePromptChoice[]
  onSelect: (id: string) => void
  /** Show the listening waveform. Pair with your own speech recognition; this component only draws it. */
  listening?: boolean
  /** Picks this choice on its own after \`autoSeconds\`, with a visible ring, so the driver doesn't have to touch it. */
  autoChoice?: string
  /** Seconds before \`autoChoice\` is picked. Default 6. */
  autoSeconds?: number
}

/**
 * A spoken-first question for drive-mode or hands-busy screens: one sentence, a listening waveform and two or three
 * big answers. With \`autoChoice\` the default answer fills a ring and picks itself, and any touch on the card cancels
 * the auto-pick. Announced politely once.
 */
export function VoicePrompt({ question, detail, choices, onSelect, listening = false, autoChoice, autoSeconds = 6, className, ...props }: VoicePromptProps) {
  const [left, setLeft] = React.useState(autoChoice ? autoSeconds : 0)
  const [paused, setPaused] = React.useState(false)
  const picked = React.useRef(false)
  const pick = (id: string) => {
    if (picked.current) return
    picked.current = true
    onSelect(id)
  }

  React.useEffect(() => {
    if (!autoChoice || paused) return
    const start = Date.now()
    const from = left
    const t = setInterval(() => {
      const next = Math.max(0, from - (Date.now() - start) / 1000)
      setLeft(next)
      if (next <= 0) {
        clearInterval(t)
        pick(autoChoice)
      }
    }, 100)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoChoice, paused])

  const frac = autoChoice ? left / autoSeconds : 0
  return (
    <div
      {...props}
      role="alertdialog"
      aria-live="polite"
      aria-label={typeof question === "string" ? question : "Question"}
      onPointerDownCapture={() => autoChoice && setPaused(true)}
      className={cn("flex flex-col items-center gap-[2cqw] rounded-[2cqw] bg-card p-[3cqw] text-center text-card-foreground shadow-2xl ring-1 ring-border", className)}
    >
      <Waveform active={listening} />
      <div>
        <p className="text-[max(17px,3.4cqw)] font-semibold leading-tight tracking-[-0.01em] text-balance">{question}</p>
        {detail ? <p className="mt-[0.8cqw] text-[max(12px,2.2cqw)] text-muted-foreground">{detail}</p> : null}
      </div>
      <div className="grid w-full gap-[1.4cqw]" style={{ gridTemplateColumns: \`repeat(\${choices.length}, minmax(0, 1fr))\` }}>
        {choices.map((c) => {
          const auto = autoChoice === c.id && !paused
          return (
            <AriaButton
              key={c.id}
              onPress={() => pick(c.id)}
              className={cn(
                "relative isolate min-h-[48px] overflow-hidden rounded-[1.6cqw] px-[2cqw] py-[1.8cqw] text-[max(15px,2.8cqw)] font-semibold outline-none transition-transform data-[pressed]:scale-[0.98] data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
                c.tone === "primary" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
              )}
            >
              {auto ? <span aria-hidden className="absolute inset-y-0 left-0 -z-10 bg-white/20 motion-reduce:hidden" style={{ width: \`\${(1 - frac) * 100}%\` }} /> : null}
              {c.label}
              {auto ? <span className="ml-[0.8cqw] text-[0.8em] font-medium tabular-nums opacity-80">{Math.ceil(left)}<span className="sr-only"> seconds</span></span> : null}
            </AriaButton>
          )
        })}
      </div>
      {autoChoice && paused ? <p className="text-[max(11px,1.9cqw)] text-muted-foreground">Auto-answer paused. Choose an answer.</p> : null}
    </div>
  )
}

function Waveform({ active }: { active: boolean }) {
  return (
    <div className={cn("flex h-[max(28px,5cqw)] items-center gap-[0.5cqw]", active ? "text-primary" : "text-muted-foreground")}>
      <Mic aria-hidden className="mr-[0.6cqw] size-[max(16px,2.8cqw)]" />
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className={cn("w-[max(3px,0.5cqw)] rounded-full bg-current", active ? "animate-[voicebar_900ms_ease-in-out_infinite] motion-reduce:animate-none" : "opacity-40")}
          style={{ height: \`\${30 + ((i * 37) % 60)}%\`, animationDelay: \`\${(i % 5) * -140}ms\` }}
        />
      ))}
      <span className="sr-only">{active ? "Listening" : ""}</span>
      <style>{"@keyframes voicebar{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}"}</style>
    </div>
  )
}
`;export{e as default};