var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form as AriaForm, type FormProps as AriaFormProps } from "react-aria-components"
import { cn } from "@/lib/utils"

export interface FormProps extends AriaFormProps {}

/**
 * A form that wires React Aria field validation: errors show after submit (validationBehavior="native") or live ("aria").
 * Pass server errors with \`validationErrors={{ email: "Already registered" }}\` keyed by field name.
 */
export function Form({ className, ...props }: FormProps) {
  // A size container: sections and grids follow the form's own width, so a form in a narrow panel or card stacks
  // even on a wide screen.
  return <AriaForm {...props} className={cn("@container/form flex flex-col gap-8", className)} />
}

export interface FormSectionProps extends Omit<React.ComponentProps<"section">, "title"> {
  title: React.ReactNode
  description?: React.ReactNode
}

/** A titled group of fields. Title and description sit in a left column on wide screens, above the fields on narrow ones. */
export function FormSection({ title, description, className, children, ...props }: FormSectionProps) {
  const id = React.useId()
  return (
    <section
      aria-labelledby={id}
      {...props}
      className={cn("grid gap-x-10 gap-y-5 border-t pt-8 first:border-t-0 first:pt-0 @2xl/form:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]", className)}
    >
      <div className="flex flex-col gap-1">
        <h3 id={id} className="text-sm font-semibold tracking-tight">{title}</h3>
        {description ? <p className="text-sm leading-relaxed text-muted-foreground">{description}</p> : null}
      </div>
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
    </section>
  )
}

export interface FormGridProps extends React.ComponentProps<"div"> {
  /** Columns from the \`sm\` breakpoint up (always one column on phones). */
  columns?: 2 | 3 | 4
}

const cols = { 2: "@sm/form:grid-cols-2", 3: "@md/form:grid-cols-3", 4: "@sm/form:grid-cols-2 @2xl/form:grid-cols-4" }

/** Lays fields out in responsive columns. Use \`className="sm:col-span-2"\` on a child to span. */
export function FormGrid({ columns = 2, className, ...props }: FormGridProps) {
  return <div {...props} className={cn("grid gap-x-4 gap-y-5", cols[columns], className)} />
}

export interface FormActionsProps extends React.ComponentProps<"div"> {
  align?: "start" | "end" | "between"
}

/** The button row at the end of a form, with a top rule. Put the primary (submit) button last. */
export function FormActions({ align = "end", className, ...props }: FormActionsProps) {
  return (
    <div
      {...props}
      className={cn(
        "flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:items-center",
        align === "end" && "sm:justify-end",
        align === "between" && "sm:justify-between",
        className,
      )}
    />
  )
}
`;export{e as default};