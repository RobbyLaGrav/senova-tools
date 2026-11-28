// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// Tells an animation loop whether it is worth running: the element must be on
// (or near) the screen and the tab must be visible. Thumbnails can show many
// items at once, so every loop in this chapter goes through here.
export function watchActivity(
  element: Element,
  onChange: (active: boolean) => void,
): () => void {
  let onScreen = true
  let pageVisible = !document.hidden
  let last: boolean | null = null

  const emit = () => {
    const next = onScreen && pageVisible
    if (next !== last) {
      last = next
      onChange(next)
    }
  }

  let observer: IntersectionObserver | undefined
  if (typeof IntersectionObserver !== "undefined") {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) onScreen = entry.isIntersecting
        emit()
      },
      { rootMargin: "120px" },
    )
    observer.observe(element)
  }

  const onVisibility = () => {
    pageVisible = !document.hidden
    emit()
  }
  document.addEventListener("visibilitychange", onVisibility)
  emit()

  return () => {
    observer?.disconnect()
    document.removeEventListener("visibilitychange", onVisibility)
  }
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}
