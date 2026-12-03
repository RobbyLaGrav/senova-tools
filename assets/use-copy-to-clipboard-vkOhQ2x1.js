var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"

export interface UseCopyToClipboardOptions {
  /** How long \`copied\` stays true, in ms. Default 1600. */
  timeout?: number
  onCopy?: (text: string) => void
  onError?: (error: unknown) => void
}

/**
 * Copy text to the clipboard and expose a short-lived \`copied\` flag for feedback.
 * Falls back to a hidden textarea when the async Clipboard API is unavailable.
 */
export function useCopyToClipboard({ timeout = 1600, onCopy, onError }: UseCopyToClipboardOptions = {}) {
  const [copied, setCopied] = React.useState(false)
  const [error, setError] = React.useState<unknown>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  React.useEffect(() => () => clearTimeout(timer.current), [])

  const copy = React.useCallback(
    async (text: string) => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text)
        } else {
          const ta = document.createElement("textarea")
          ta.value = text
          ta.setAttribute("readonly", "")
          ta.style.position = "fixed"
          ta.style.opacity = "0"
          document.body.appendChild(ta)
          ta.select()
          document.execCommand("copy")
          ta.remove()
        }
        setError(null)
        setCopied(true)
        onCopy?.(text)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(false), timeout)
        return true
      } catch (e) {
        setError(e)
        setCopied(false)
        onError?.(e)
        return false
      }
    },
    [timeout, onCopy, onError],
  )

  const reset = React.useCallback(() => { clearTimeout(timer.current); setCopied(false) }, [])
  return { copy, copied, error, reset }
}
`;export{e as default};