var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"

/** Returns \`value\` after it has stopped changing for \`delay\` ms. Use for search-as-you-type. */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = React.useState(value)
  React.useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

/**
 * Returns a debounced version of \`callback\` with \`cancel\` and \`flush\` methods.
 * The latest callback is always used, so it is safe to pass an inline function.
 */
export function useDebouncedCallback<A extends unknown[]>(callback: (...args: A) => void, delay = 300) {
  const cb = React.useRef(callback)
  cb.current = callback
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pending = React.useRef<A | null>(null)

  React.useEffect(() => () => clearTimeout(timer.current), [])

  return React.useMemo(() => {
    const fn = (...args: A) => {
      pending.current = args
      clearTimeout(timer.current)
      timer.current = setTimeout(() => { pending.current = null; cb.current(...args) }, delay)
    }
    fn.cancel = () => { clearTimeout(timer.current); pending.current = null }
    fn.flush = () => {
      clearTimeout(timer.current)
      if (pending.current) { const a = pending.current; pending.current = null; cb.current(...a) }
    }
    return fn
  }, [delay])
}
`;export{e as default};