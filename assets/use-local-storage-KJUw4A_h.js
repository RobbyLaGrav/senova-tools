var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"

type SetValue<T> = (value: T | ((prev: T) => T)) => void

const EVENT = "senova:local-storage"

/**
 * \`useState\` persisted to localStorage (JSON). SSR-safe: renders \`initialValue\` on the server and first paint,
 * stays in sync across hooks using the same key and across browser tabs. Returns [value, setValue, remove].
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, SetValue<T>, () => void] {
  const initialRef = React.useRef(initialValue)
  const cache = React.useRef<{ raw: string | null; value: T } | null>(null)

  const read = React.useCallback((): T => {
    let raw: string | null = null
    try { raw = window.localStorage.getItem(key) } catch { raw = null }
    if (cache.current && cache.current.raw === raw) return cache.current.value
    let value = initialRef.current
    if (raw !== null) {
      try { value = JSON.parse(raw) as T } catch { value = initialRef.current }
    }
    cache.current = { raw, value }
    return value
  }, [key])

  const subscribe = React.useCallback(
    (onChange: () => void) => {
      const onStorage = (e: StorageEvent) => { if (e.key === null || e.key === key) onChange() }
      const onLocal = (e: Event) => { if ((e as CustomEvent<string>).detail === key) onChange() }
      window.addEventListener("storage", onStorage)
      window.addEventListener(EVENT, onLocal)
      return () => { window.removeEventListener("storage", onStorage); window.removeEventListener(EVENT, onLocal) }
    },
    [key],
  )

  const value = React.useSyncExternalStore(subscribe, read, () => initialRef.current)

  const setValue = React.useCallback<SetValue<T>>(
    (next) => {
      const prev = read()
      const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next
      try { window.localStorage.setItem(key, JSON.stringify(resolved)) } catch { /* quota or private mode */ }
      window.dispatchEvent(new CustomEvent(EVENT, { detail: key }))
    },
    [key, read],
  )

  const remove = React.useCallback(() => {
    try { window.localStorage.removeItem(key) } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent(EVENT, { detail: key }))
  }, [key])

  return [value, setValue, remove]
}
`;export{e as default};