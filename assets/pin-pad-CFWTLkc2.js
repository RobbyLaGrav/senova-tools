var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Delete, Fingerprint } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface PinPadProps {
  /** "pin" shows dots for a fixed \`length\`; "amount" builds a currency amount with a decimal key. */
  mode?: "pin" | "amount"
  /** PIN length (pin mode). Default 4. */
  length?: number
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  /** Pin mode: called when all digits are entered. Amount mode: called on Enter. */
  onComplete?: (value: string) => void
  /** Show the error state (red dots and a shake). Clear it by changing the value. */
  isInvalid?: boolean
  /** Text under the display (hint or error). */
  message?: React.ReactNode
  /** Amount mode: ISO currency. Default "USD". */
  currency?: string
  /** Amount mode: maximum amount in major units. */
  maxAmount?: number
  /** Bottom-left key: a biometric shortcut. Omitted = empty slot (pin) or decimal point (amount). */
  onBiometric?: () => void
  /** Listen to the physical keyboard while the pad has focus ("focus", default) or anywhere on the page ("global"). */
  keyboard?: "focus" | "global" | "off"
  /** Vibrate briefly on each press where supported. Default true. */
  haptics?: boolean
  isDisabled?: boolean
  "aria-label"?: string
  className?: string
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"]
const LETTERS: Record<string, string> = { "2": "ABC", "3": "DEF", "4": "GHI", "5": "JKL", "6": "MNO", "7": "PQRS", "8": "TUV", "9": "WXYZ" }

/**
 * A numeric keypad for PINs and amounts: big touch keys with press feedback (and a light vibration where supported),
 * dot or currency display, backspace and full keyboard support (digits, Backspace, Enter). Pin mode fires \`onComplete\`.
 */
export function PinPad({
  mode = "pin",
  length = 4,
  value,
  defaultValue = "",
  onChange,
  onComplete,
  isInvalid,
  message,
  currency = "USD",
  maxAmount = 99999,
  onBiometric,
  keyboard = "focus",
  haptics = true,
  isDisabled,
  className,
  ...props
}: PinPadProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const current = value ?? internal
  const [flash, setFlash] = React.useState<string | null>(null)
  const [shake, setShake] = React.useState(0)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const currentRef = React.useRef(current)
  currentRef.current = current

  const displayRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    if (isInvalid) setShake((n) => n + 1)
  }, [isInvalid])
  React.useEffect(() => {
    const el = displayRef.current
    if (!shake || !el || typeof el.animate !== "function" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
    el.animate([{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(7px)" }, { transform: "translateX(-5px)" }, { transform: "translateX(3px)" }, { transform: "translateX(0)" }], { duration: 360, easing: "ease-in-out" })
  }, [shake])

  const set = (v: string) => {
    if (value === undefined) setInternal(v)
    onChange?.(v)
  }

  const buzz = () => {
    if (haptics && typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(8)
      } catch {
        /* not allowed */
      }
    }
  }

  const press = (key: string) => {
    if (isDisabled) return
    buzz()
    setFlash(key)
    window.setTimeout(() => setFlash((f) => (f === key ? null : f)), 140)
    const cur = currentRef.current
    if (key === "back") return set(cur.slice(0, -1))
    if (key === "enter") return onComplete?.(cur)
    if (mode === "pin") {
      if (!/^\\d$/.test(key) || cur.length >= length) return
      const next = cur + key
      set(next)
      if (next.length === length) window.setTimeout(() => onComplete?.(next), 120)
      return
    }
    // Amount: digits and one decimal point, two decimals max, no leading zeros.
    if (key === ".") {
      if (cur.includes(".")) return
      return set((cur || "0") + ".")
    }
    if (!/^\\d$/.test(key)) return
    if (/\\.\\d{2}$/.test(cur)) return
    const next = cur === "0" ? key : cur + key
    if (Number(next) > maxAmount) {
      setShake((n) => n + 1)
      return
    }
    set(next)
  }

  const onKey = (e: KeyboardEvent | React.KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    let k: string | null = null
    if (/^\\d$/.test(e.key)) k = e.key
    else if (e.key === "Backspace" || e.key === "Delete") k = "back"
    else if (e.key === "Enter") k = "enter"
    else if ((e.key === "." || e.key === ",") && mode === "amount") k = "."
    if (!k) return
    e.preventDefault()
    press(k)
  }

  React.useEffect(() => {
    if (keyboard !== "global") return
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) && !rootRef.current?.contains(t)) return
      onKey(e)
    }
    window.addEventListener("keydown", h)
    return () => window.removeEventListener("keydown", h)
  })

  const amountText = React.useMemo(() => {
    if (mode !== "amount") return ""
    const [int = "0", dec] = current.split(".")
    const symbol = new Intl.NumberFormat("en-US", { style: "currency", currency }).formatToParts(0).find((p) => p.type === "currency")?.value ?? "$"
    return \`\${symbol}\${Number(int || "0").toLocaleString("en-US")}\${dec !== undefined ? "." + dec : ""}\`
  }, [current, mode, currency])

  const bottomLeft = onBiometric ? "bio" : mode === "amount" ? "." : null

  return (
    <div
      ref={rootRef}
      data-slot="pin-pad"
      role="group"
      aria-label={props["aria-label"] ?? (mode === "pin" ? "PIN pad" : "Amount keypad")}
      tabIndex={keyboard === "focus" ? 0 : undefined}
      onKeyDown={keyboard === "focus" ? onKey : undefined}
      className={cn("flex w-full max-w-72 flex-col items-center gap-6 rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40", isDisabled && "opacity-50", className)}
    >
      <div ref={displayRef} className="flex flex-col items-center gap-2">
        {mode === "pin" ? (
          <div role="img" aria-label={\`\${current.length} of \${length} digits entered\`} className="flex h-8 items-center gap-3.5">
            {Array.from({ length }, (_, i) => {
              const filled = i < current.length
              return (
                <span
                  key={i}
                  className={cn(
                    "size-3.5 rounded-full border-2 transition-[background-color,border-color,transform] duration-200 ease-spring",
                    filled ? "scale-110 border-primary bg-primary" : "border-muted-foreground/35 bg-transparent",
                    isInvalid && "border-destructive bg-destructive",
                  )}
                />
              )
            })}
          </div>
        ) : (
          <output aria-live="polite" className={cn("flex h-12 items-center text-4xl font-semibold tracking-tight tabular-nums transition-colors", !current && "text-muted-foreground/60", isInvalid && "text-destructive")}>
            {amountText}
          </output>
        )}
        <div aria-live="polite" className={cn("min-h-5 text-sm", isInvalid ? "font-medium text-destructive" : "text-muted-foreground")}>
          {message}
        </div>
      </div>
      <div className="grid w-full grid-cols-3 gap-3">
        {[...KEYS, bottomLeft ?? "", "0", "back"].map((k, i) => {
          if (!k) return <span key={i} />
          const label = k === "back" ? "Delete" : k === "bio" ? "Use biometrics" : k === "." ? "Decimal point" : k
          return (
            <AriaButton
              key={k}
              aria-label={label}
              isDisabled={isDisabled || (k === "back" && !current)}
              excludeFromTabOrder={keyboard === "focus"}
              onPress={() => (k === "bio" ? onBiometric?.() : press(k))}
              className={cn(
                "relative flex aspect-[1.35] cursor-default select-none flex-col items-center justify-center overflow-hidden rounded-2xl outline-none",
                "transition-[background-color,transform,box-shadow] duration-150 ease-out",
                /\\d/.test(k) ? "bg-muted/70 text-foreground shadow-[inset_0_-1px_0_var(--color-border)]" : k === "." ? "text-foreground" : "text-muted-foreground",
                "data-[hovered]:bg-accent data-[pressed]:scale-[0.94] data-[pressed]:bg-accent",
                "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/50 data-[disabled]:opacity-40",
                flash === k && "scale-[0.94] bg-accent",
              )}
            >
              {k === "back" ? (
                <Delete aria-hidden className="size-6" />
              ) : k === "bio" ? (
                <Fingerprint aria-hidden className="size-7 text-primary" />
              ) : (
                <>
                  <span className="text-2xl font-medium leading-none tabular-nums">{k}</span>
                  {mode === "pin" && LETTERS[k] ? <span className="mt-1 text-[9px] font-semibold tracking-[0.18em] text-muted-foreground">{LETTERS[k]}</span> : null}
                </>
              )}
              <span aria-hidden className={cn("pointer-events-none absolute inset-0 rounded-[inherit] bg-primary/15 opacity-0 transition-opacity duration-300", flash === k && "opacity-100 duration-0")} />
            </AriaButton>
          )
        })}
      </div>
    </div>
  )
}
`;export{e as default};