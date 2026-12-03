var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { DialogTrigger, Form, OverlayTriggerStateContext } from "react-aria-components"
import { Check } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { DialogContent, DialogDescription, DialogHeader, DialogTitle, type DialogContentProps } from "@/components/ui/dialog"

/** Wraps the trigger and the WizardDialog. */
export { DialogTrigger as WizardDialogTrigger }

export type WizardValues = Record<string, FormDataEntryValue>

export interface WizardStep {
  id: string
  /** Short label for the step indicator. */
  label: string
  title: React.ReactNode
  description?: React.ReactNode
  /** Fields for this step. Use React Aria fields with \`name\` and validation props (isRequired, type, minLength...). */
  content: React.ReactNode
  /** Extra checks after native validation. Return field errors keyed by name to block the step. */
  validate?: (values: WizardValues) => Record<string, string> | null | Promise<Record<string, string> | null>
}

export interface WizardDialogProps extends Omit<DialogContentProps, "children"> {
  steps: WizardStep[]
  /** Runs after the last step validates, with every step's values merged. Return a promise for a pending state. */
  onComplete?: (values: WizardValues) => void | Promise<unknown>
  submitLabel?: React.ReactNode
}

/** Numbered step indicator with completed checks; usable on its own. */
export function StepIndicator({ steps, current, className }: { steps: { id: string; label: string }[]; current: number; className?: string }) {
  return (
    <ol className={cn("flex items-center", className)}>
      {steps.map((s, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={s.id} aria-current={active ? "step" : undefined} className={cn("flex items-center gap-2", i < steps.length - 1 && "flex-1")}>
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums transition-colors duration-300",
                done && "border-primary bg-primary text-primary-foreground",
                active && "border-primary bg-primary/10 text-primary ring-4 ring-primary/10",
                !done && !active && "border-border text-muted-foreground",
              )}
            >
              {done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
              <span className="sr-only">{done ? " (completed)" : ""}</span>
            </span>
            <span className={cn("hidden whitespace-nowrap text-sm sm:inline", active ? "font-medium text-foreground" : "text-muted-foreground")}>{s.label}</span>
            {i < steps.length - 1 ? (
              <span aria-hidden className="mx-2 h-px flex-1 bg-border">
                <span className={cn("block h-full bg-primary transition-[width] duration-500 ease-out-expo", done ? "w-full" : "w-0")} />
              </span>
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}

/**
 * A multi-step modal: a step indicator, one form per step validated before moving on, Back / Continue, and a final submit.
 * Steps stay mounted so values survive going back. Native field validation plus an optional async \`validate\` per step.
 */
export function WizardDialog({ steps, onComplete, submitLabel = "Finish", size = "lg", ...props }: WizardDialogProps) {
  const [index, setIndex] = React.useState(0)
  const [values, setValues] = React.useState<WizardValues>({})
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [pending, setPending] = React.useState(false)
  const baseId = React.useId()
  const step = steps[index]!
  const last = index === steps.length - 1

  const reset = () => {
    setIndex(0)
    setValues({})
    setErrors({})
  }
  // Start fresh each time the dialog is opened again.
  const overlay = React.useContext(OverlayTriggerStateContext)
  const isOpen = overlay?.isOpen ?? props.isOpen
  React.useEffect(() => {
    if (!isOpen) reset()
  }, [isOpen])

  return (
    <DialogContent size={size} isDismissable={false} {...props}>
      {({ close }) => (
        <>
          <StepIndicator steps={steps} current={index} className="pr-8" />
          <div className="-mx-6 border-t" />
          <DialogHeader key={step.id} className="animate-slide-in-bottom">
            <DialogTitle>{step.title}</DialogTitle>
            {step.description ? <DialogDescription>{step.description}</DialogDescription> : null}
          </DialogHeader>
          {steps.map((s, i) => (
            <Form
              key={s.id}
              id={\`\${baseId}-\${s.id}\`}
              hidden={i !== index}
              validationErrors={i === index ? errors : undefined}
              className={cn("flex flex-col gap-4", i === index && "animate-slide-in-bottom")}
              onSubmit={async (e) => {
                e.preventDefault()
                const stepValues = Object.fromEntries(new FormData(e.currentTarget)) as WizardValues
                const merged = { ...values, ...stepValues }
                setPending(true)
                try {
                  const errs = (await s.validate?.(merged)) ?? null
                  if (errs && Object.keys(errs).length) {
                    setErrors(errs)
                    return
                  }
                  setErrors({})
                  setValues(merged)
                  if (last) {
                    await onComplete?.(merged)
                    close()
                  } else setIndex(i + 1)
                } finally {
                  setPending(false)
                }
              }}
            >
              {s.content}
            </Form>
          ))}
          <div className="mt-2 flex items-center justify-between gap-2 border-t pt-4">
            <span className="text-xs tabular-nums text-muted-foreground">Step {index + 1} of {steps.length}</span>
            <div className="flex gap-2">
              {index > 0 ? (
                <Button variant="outline" onPress={() => { setErrors({}); setIndex(index - 1) }} isDisabled={pending}>Back</Button>
              ) : (
                <Button variant="outline" onPress={close}>Cancel</Button>
              )}
              <Button type="submit" form={\`\${baseId}-\${step.id}\`} isPending={pending}>
                {last ? submitLabel : "Continue"}
              </Button>
            </div>
          </div>
        </>
      )}
    </DialogContent>
  )
}
`;export{e as default};