var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"

export interface UseControllableStateParams<T> {
  /** Controlled value. When defined, the hook mirrors it. */
  value?: T
  /** Initial value when uncontrolled. */
  defaultValue: T
  /** Called with every requested change, controlled or not. */
  onChange?: (value: T) => void
}

/**
 * State that can be controlled (\`value\` + \`onChange\`) or uncontrolled (\`defaultValue\`), the pattern every input uses.
 * Returns [value, setValue] where setValue accepts a value or updater.
 */
export function useControllableState<T>({ value, defaultValue, onChange }: UseControllableStateParams<T>) {
  const [internal, setInternal] = React.useState(defaultValue)
  const isControlled = value !== undefined
  const current = isControlled ? (value as T) : internal
  const currentRef = React.useRef(current)
  currentRef.current = current
  const onChangeRef = React.useRef(onChange)
  onChangeRef.current = onChange

  const setValue = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === "function" ? (next as (p: T) => T)(currentRef.current) : next
      if (Object.is(resolved, currentRef.current)) return
      if (!isControlled) setInternal(resolved)
      currentRef.current = resolved
      onChangeRef.current?.(resolved)
    },
    [isControlled],
  )

  return [current, setValue] as const
}
`;export{e as default};