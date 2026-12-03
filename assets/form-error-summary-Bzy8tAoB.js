var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { AlertCircle as CircleAlert } from "@/components/ui/icons"
import { cn, scrollWithin } from "@/lib/utils"

export interface FormError {
  /** The id of the field's input element, so the link can focus it. */
  fieldId: string
  /** What is wrong and how to fix it, e.g. "Enter an email address like name@company.com". */
  message: string
}

export interface FormErrorSummaryProps extends Omit<React.ComponentProps<"div">, "title"> {
  errors: FormError[]
  title?: React.ReactNode
  /** Move focus to the summary when errors appear (recommended after a failed submit). */
  autoFocus?: boolean
}

/**
 * Lists every validation error at the top of a form after a failed submit. It takes focus and is announced,
 * and each error is a link that focuses and scrolls to its field. Render nothing when \`errors\` is empty.
 */
export function FormErrorSummary({ errors, title, autoFocus = true, className, ...props }: FormErrorSummaryProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const titleId = React.useId()
  const signature = errors.map((e) => e.fieldId + e.message).join("|")
  React.useEffect(() => {
    if (autoFocus && signature) ref.current?.focus()
  }, [signature, autoFocus])
  if (!errors.length) return null
  const count = errors.length
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      aria-labelledby={titleId}
      {...props}
      className={cn(
        "animate-slide-in-top rounded-xl border border-destructive/30 bg-destructive/5 p-4 outline-none focus-visible:ring-[3px] focus-visible:ring-destructive/30",
        className,
      )}
    >
      <div className="flex gap-3">
        <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-destructive" />
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="text-sm font-semibold text-destructive">
            {title ?? \`There \${count === 1 ? "is 1 problem" : \`are \${count} problems\`} with your submission\`}
          </h2>
          <ul className="mt-2 flex list-disc flex-col gap-1 pl-4 text-sm marker:text-destructive/60">
            {errors.map((e) => (
              <li key={e.fieldId}>
                <a
                  href={\`#\${e.fieldId}\`}
                  onClick={(ev) => {
                    const el = document.getElementById(e.fieldId)
                    if (!el) return
                    ev.preventDefault()
                    scrollWithin(el, "nearest", "smooth")
                    el.focus({ preventScroll: true })
                  }}
                  className="rounded-sm text-foreground underline decoration-destructive/40 underline-offset-4 outline-none transition-colors hover:decoration-destructive focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {e.message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};