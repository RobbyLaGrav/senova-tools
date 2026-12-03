var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { TextField as AriaTextField, Input as AriaInput, TextArea as AriaTextArea, type TextFieldProps as AriaTextFieldProps, type InputProps, type TextAreaProps, type ValidationResult, composeRenderProps } from "react-aria-components"
import { cn } from "@/lib/utils"
import { Label, FieldDescription, FieldError, inputStyles } from "@/components/ui/field"

export function Input({ className, ...props }: InputProps) {
  return <AriaInput {...props} className={composeRenderProps(className, (c) => cn(inputStyles, "h-9", c))} />
}

export function TextArea({ className, ...props }: TextAreaProps) {
  return <AriaTextArea {...props} className={composeRenderProps(className, (c) => cn(inputStyles, "min-h-20 resize-y py-2", c))} />
}

export interface TextFieldProps extends AriaTextFieldProps {
  label?: React.ReactNode
  description?: React.ReactNode
  errorMessage?: string | ((v: ValidationResult) => string)
  placeholder?: string
  /** Render a multi-line textarea instead of an input. */
  multiline?: boolean
  rows?: number
}

/**
 * A labelled text input with description and validation message.
 * Supports native validation props (isRequired, type="email", minLength, pattern, validate).
 */
export function TextField({ label, description, errorMessage, placeholder, multiline, rows, className, ...props }: TextFieldProps) {
  return (
    <AriaTextField {...props} className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", c))}>
      {label ? <Label>{label}</Label> : null}
      {multiline ? <TextArea placeholder={placeholder} rows={rows} /> : <Input placeholder={placeholder} />}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </AriaTextField>
  )
}
`;export{e as default};