var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { AlertCircle, ArrowLeft, ArrowRight, Check, RotateCcw } from "@/components/ui/icons"
import { cn, scrollWithin } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Stepper } from "@/components/ui/stepper"

export type StepErrors = Record<string, string | undefined>

export interface MultiStepFormStep<V> {
  /** Stable id, used by \`goTo\` and the review's Edit links. */
  id: string
  /** Short title: the indicator label and the step heading. */
  title: string
  description?: React.ReactNode
  /** Field errors keyed by field name. Return an empty object (or nothing) when the step is valid. */
  validate?: (values: V) => StepErrors | null | undefined
  /** The step's fields. Spread \`form.field("name")\` onto each field for its id and error. */
  render: (form: MultiStepFormApi<V>) => React.ReactNode
}

export interface MultiStepFormApi<V> {
  values: V
  setValue: <K extends keyof V>(name: K, value: V[K]) => void
  /** Index of the current step. */
  step: number
  steps: MultiStepFormStep<V>[]
  /** Error for a field, shown once the user has tried to continue from its step. */
  error: (name: string) => string | undefined
  /** Props for a React Aria field: \`id\` (so the summary can focus it), \`isInvalid\` and \`errorMessage\`. */
  field: (name: string) => { id: string; isInvalid: boolean; errorMessage?: string }
  /** Go to a step by id or index. Forward jumps validate every step on the way. */
  goTo: (step: string | number, opts?: { returnToReview?: boolean }) => void
}

export interface MultiStepFormProps<V> extends Omit<React.ComponentProps<"div">, "onSubmit" | "children"> {
  steps: MultiStepFormStep<V>[]
  initialValues: V
  /** Runs after the last step validates. Return a promise to show a pending Submit. Throw to keep the form open. */
  onSubmit: (values: V) => void | Promise<unknown>
  /** Save values and position in sessionStorage under this key, so a reload resumes where the user left off. */
  persistKey?: string
  submitLabel?: React.ReactNode
  /** Shown after a successful submit. \`reset\` starts a fresh form. */
  renderSuccess?: (values: V, reset: () => void) => React.ReactNode
}

type Saved<V> = { values: V; step: number; furthest: number }

const MultiStepFormContext = React.createContext<MultiStepFormApi<any> | null>(null)

/** Reads the surrounding MultiStepForm (values, \`goTo\`, errors) from inside a step. */
export function useMultiStepForm<V = Record<string, unknown>>() {
  const ctx = React.useContext(MultiStepFormContext)
  if (!ctx) throw new Error("useMultiStepForm must be used inside <MultiStepForm>")
  return ctx as MultiStepFormApi<V>
}

function readSaved<V>(key?: string): Saved<V> | null {
  if (!key) return null
  try {
    const raw = window.sessionStorage.getItem(key)
    return raw ? (JSON.parse(raw) as Saved<V>) : null
  } catch {
    return null
  }
}
function writeSaved<V>(key: string | undefined, data: Saved<V> | null) {
  if (!key) return
  try {
    if (data) window.sessionStorage.setItem(key, JSON.stringify(data))
    else window.sessionStorage.removeItem(key)
  } catch {
    /* storage blocked: progress just isn't saved */
  }
}
const hasErrors = (e: StepErrors | null | undefined): e is StepErrors => !!e && Object.values(e).some(Boolean)

/**
 * A wizard form: steps with their own validation (no moving on until the step is valid, with an error summary),
 * a clickable step indicator, Back / Next / Submit, values kept across steps, focus moved to each step's heading,
 * and optional sessionStorage progress via \`persistKey\`. Put a MultiStepReview in the last step.
 */
export function MultiStepForm<V extends Record<string, unknown>>({
  steps, initialValues, onSubmit, persistKey, submitLabel = "Submit", renderSuccess, className, ...props
}: MultiStepFormProps<V>) {
  const [values, setValues] = React.useState<V>(initialValues)
  const [step, setStep] = React.useState(0)
  const [furthest, setFurthest] = React.useState(0)
  const [attempted, setAttempted] = React.useState<Record<number, boolean>>({})
  const [returnTo, setReturnTo] = React.useState<number | null>(null)
  const [pending, setPending] = React.useState(false)
  const [submitted, setSubmitted] = React.useState<V | null>(null)
  const [restored, setRestored] = React.useState(false)
  const [hydrated, setHydrated] = React.useState(false)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const summaryRef = React.useRef<HTMLDivElement>(null)
  const moved = React.useRef(false)
  const baseId = React.useId()
  const last = steps.length - 1
  const current = steps[step]!

  // Restore saved progress after mount (SSR-safe), then save on every change.
  React.useEffect(() => {
    const saved = readSaved<V>(persistKey)
    if (saved && saved.values) {
      setValues({ ...initialValues, ...saved.values })
      setStep(Math.min(saved.step ?? 0, last))
      setFurthest(Math.min(saved.furthest ?? 0, last))
      if ((saved.furthest ?? 0) > 0 || JSON.stringify(saved.values) !== JSON.stringify(initialValues)) setRestored(true)
    }
    setHydrated(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [persistKey])
  React.useEffect(() => {
    if (hydrated && !submitted) writeSaved(persistKey, { values, step, furthest })
  }, [hydrated, persistKey, values, step, furthest, submitted])

  // Move focus to the new step's heading (not on first render, so the page doesn't jump on load).
  React.useEffect(() => {
    if (!moved.current) return
    const h = headingRef.current
    if (!h) return
    h.focus({ preventScroll: true })
    scrollWithin(h, "nearest")
  }, [step, submitted])

  const fieldId = (name: string) => \`\${baseId}-\${name}\`
  const errorsFor = (i: number) => steps[i]?.validate?.(values) ?? null
  const visibleErrors = attempted[step] ? errorsFor(step) : null
  const errorList = visibleErrors ? Object.entries(visibleErrors).filter((e): e is [string, string] => !!e[1]) : []

  const show = (i: number) => {
    moved.current = true
    setStep(i)
    setFurthest((f) => Math.max(f, i))
  }

  /** Validate steps from the current one up to (not including) \`target\`; stop at the first invalid one. */
  const goTo = (target: string | number, opts?: { returnToReview?: boolean }) => {
    const t = typeof target === "number" ? target : steps.findIndex((s) => s.id === target)
    if (t < 0 || t > last || t === step) return
    setReturnTo(opts?.returnToReview ? step : null)
    if (t < step) return show(t)
    for (let i = step; i < t; i++) {
      if (hasErrors(errorsFor(i))) {
        setAttempted((a) => ({ ...a, [i]: true }))
        if (i !== step) show(i)
        else requestAnimationFrame(() => summaryRef.current?.focus({ preventScroll: true }))
        return
      }
    }
    show(t)
  }

  const next = () => goTo(returnTo ?? step + 1)
  const back = () => { setReturnTo(null); show(Math.max(0, step - 1)) }

  const submit = async () => {
    for (let i = 0; i <= last; i++) {
      if (hasErrors(errorsFor(i))) {
        setAttempted((a) => ({ ...a, [i]: true }))
        if (i !== step) show(i)
        return
      }
    }
    setPending(true)
    try {
      await onSubmit(values)
      writeSaved(persistKey, null)
      moved.current = true
      setSubmitted(values)
    } catch {
      /* onSubmit reports its own error; keep the form as it is */
    } finally {
      setPending(false)
    }
  }

  const reset = () => {
    writeSaved(persistKey, null)
    setValues(initialValues)
    setAttempted({})
    setReturnTo(null)
    setFurthest(0)
    setSubmitted(null)
    setRestored(false)
    moved.current = true
    setStep(0)
  }

  const api: MultiStepFormApi<V> = {
    values,
    setValue: (name, value) => setValues((v) => ({ ...v, [name]: value })),
    step,
    steps,
    error: (name) => visibleErrors?.[name] || undefined,
    field: (name) => {
      const msg = visibleErrors?.[name] || undefined
      return { id: fieldId(name), isInvalid: !!msg, errorMessage: msg }
    },
    goTo,
  }

  const focusField = (name: string) => {
    const el = document.getElementById(fieldId(name))
    if (!el) return
    const target = el.matches("input, select, textarea, button, [tabindex]") ? el : el.querySelector<HTMLElement>("input, select, textarea, button, [tabindex]")
    ;(target ?? el).focus({ preventScroll: true })
    scrollWithin(target ?? el, "nearest")
  }

  if (submitted && renderSuccess) {
    return (
      <div data-slot="multi-step-form" className={cn("w-full", className)} {...props}>
        <h2 ref={headingRef} tabIndex={-1} className="sr-only">Submitted</h2>
        {renderSuccess(submitted, reset)}
      </div>
    )
  }

  return (
    <MultiStepFormContext.Provider value={api}>
      <div data-slot="multi-step-form" className={cn("flex w-full min-w-0 flex-col", className)} {...props}>
        <div className="border-b px-4 pb-4 pt-5 sm:px-6">
          <Stepper
            size="sm"
            aria-label="Form steps"
            steps={steps.map((s, i) => ({ title: s.title, isDisabled: i > furthest }))}
            currentStep={submitted ? steps.length : step}
            onStepChange={submitted ? undefined : (i) => goTo(i)}
            allowSkipAhead
          />
        </div>

        {submitted ? (
          <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
            <span className="grid size-11 place-items-center rounded-full bg-success/15 text-success"><Check className="size-5" /></span>
            <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold tracking-tight outline-none">Sent</h2>
            <Button variant="outline" size="sm" onPress={reset} className="mt-2"><RotateCcw />Start over</Button>
          </div>
        ) : (
          <form
            noValidate
            className="flex flex-col"
            aria-labelledby={\`\${baseId}-title\`}
            onSubmit={(e) => { e.preventDefault(); if (step === last) void submit(); else next() }}
          >
            <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
              {restored ? (
                <div className="flex animate-fade-in flex-wrap items-center justify-between gap-2 rounded-lg bg-info/10 px-3 py-2 text-xs text-info">
                  <span>We kept your answers from earlier in this tab.</span>
                  <Button variant="link" size="xs" className="text-info" onPress={reset}>Start over</Button>
                </div>
              ) : null}
              <div className="flex flex-col gap-1">
                <p className="text-xs font-medium tabular-nums text-muted-foreground">Step {step + 1} of {steps.length}</p>
                <h2 id={\`\${baseId}-title\`} ref={headingRef} tabIndex={-1} className="rounded-sm text-lg font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {current.title}
                </h2>
                {current.description ? <p className="text-sm text-muted-foreground">{current.description}</p> : null}
              </div>

              {errorList.length ? (
                <div ref={summaryRef} tabIndex={-1} role="alert" className="animate-slide-in-top rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 outline-none focus-visible:ring-[3px] focus-visible:ring-destructive/30">
                  <p className="flex items-center gap-2 text-sm font-medium text-destructive">
                    <AlertCircle aria-hidden className="size-4 shrink-0" />
                    {errorList.length === 1 ? "Fix 1 thing to continue" : \`Fix \${errorList.length} things to continue\`}
                  </p>
                  <ul className="mt-1.5 flex list-disc flex-col gap-0.5 pl-10 text-sm marker:text-destructive/60">
                    {errorList.map(([name, msg]) => (
                      <li key={name}>
                        <a
                          href={\`#\${fieldId(name)}\`}
                          onClick={(e) => { e.preventDefault(); focusField(name) }}
                          className="rounded-sm underline decoration-destructive/40 underline-offset-4 outline-none hover:decoration-destructive focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {msg}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div key={current.id} className="flex animate-fade-in flex-col gap-5">{current.render(api)}</div>
            </div>

            <div className="flex items-center gap-2 border-t bg-muted/30 px-4 py-3 sm:px-6">
              {step > 0 ? <Button variant="ghost" onPress={back}><ArrowLeft />Back</Button> : null}
              {persistKey ? <span className="hidden text-xs text-muted-foreground sm:inline">Progress saved in this tab</span> : null}
              <span className="flex-1" />
              {step === last ? (
                <Button type="submit" isPending={pending}><Check />{submitLabel}</Button>
              ) : (
                <Button type="submit">{returnTo === last ? "Back to review" : "Next"}<ArrowRight /></Button>
              )}
            </div>
          </form>
        )}
      </div>
    </MultiStepFormContext.Provider>
  )
}

export interface ReviewSection {
  /** The step id the Edit link goes to. */
  step: string
  /** Heading; defaults to the step's title. */
  title?: React.ReactNode
  items: { label: React.ReactNode; value: React.ReactNode }[]
}

export interface MultiStepReviewProps extends React.ComponentProps<"div"> {
  sections: ReviewSection[]
}

/** The final review step: every answer grouped by step, each group with an Edit link that returns here after saving. */
export function MultiStepReview({ sections, className, ...props }: MultiStepReviewProps) {
  const form = useMultiStepForm()
  return (
    <div data-slot="multi-step-review" className={cn("flex flex-col gap-3", className)} {...props}>
      {sections.map((s) => {
        const title = s.title ?? form.steps.find((x) => x.id === s.step)?.title ?? s.step
        return (
          <section key={s.step} aria-label={typeof title === "string" ? title : undefined} className="rounded-xl border bg-card">
            <header className="flex items-center justify-between gap-3 border-b px-4 py-2.5">
              <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
              <Button variant="link" size="sm" onPress={() => form.goTo(s.step, { returnToReview: true })}>
                Edit<span className="sr-only"> {typeof title === "string" ? title.toLowerCase() : "this step"}</span>
              </Button>
            </header>
            <dl className="grid gap-x-4 gap-y-2 px-4 py-3 text-sm sm:grid-cols-[10rem_minmax(0,1fr)]">
              {s.items.map((it, i) => (
                <React.Fragment key={i}>
                  <dt className="text-muted-foreground">{it.label}</dt>
                  <dd className="-mt-1.5 min-w-0 break-words font-medium sm:mt-0">{it.value}</dd>
                </React.Fragment>
              ))}
            </dl>
          </section>
        )
      })}
    </div>
  )
}
`;export{e as default};