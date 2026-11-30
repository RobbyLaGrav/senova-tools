// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// The layout checks shared by audit-layout.mjs (single examples) and audit-site.mjs (whole pages). Runs inside the
// page via page.evaluate, so it must stay self-contained: no imports, no closures over module scope.
export function inspect(selector = "#view-root") {
  const rootEl = document.querySelector(selector)
  const problems = []
  const over = document.documentElement.scrollWidth - innerWidth
  if (over > 2) problems.push(`wider than the screen by ${over}px`)
  const boxOver = rootEl.scrollWidth - rootEl.clientWidth
  if (boxOver > 2) problems.push(`wider than its box by ${boxOver}px`)
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT)
  const texts = []
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.textContent.trim()
    if (!t || !n.parentElement) continue
    const el = n.parentElement, cs = getComputedStyle(el)
    if (el.checkVisibility?.({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true }) === false) continue
    if (cs.visibility === "hidden" || +cs.opacity < 0.2 || el.closest("[aria-hidden=true],svg,[data-sr-only],.sr-only")) continue
    const r = document.createRange(); r.selectNodeContents(n)
    // Crop each line box to the scroll/clip boxes around it, so text scrolled or clamped out of view isn't "overlapping".
    let clipBox = null
    for (let p = el; p && p !== rootEl; p = p.parentElement) {
      const ps = getComputedStyle(p)
      if (/(hidden|clip|auto|scroll)/.test(ps.overflowX + ps.overflowY)) {
        const q = p.getBoundingClientRect()
        clipBox = clipBox ? new DOMRect(Math.max(q.left, clipBox.left), Math.max(q.top, clipBox.top), Math.min(q.right, clipBox.right) - Math.max(q.left, clipBox.left), Math.min(q.bottom, clipBox.bottom) - Math.max(q.top, clipBox.top)) : q
      }
    }
    const crop = (x) => (clipBox ? new DOMRect(Math.max(x.left, clipBox.left), Math.max(x.top, clipBox.top), Math.min(x.right, clipBox.right) - Math.max(x.left, clipBox.left), Math.min(x.bottom, clipBox.bottom) - Math.max(x.top, clipBox.top)) : x)
    const rects = [...r.getClientRects()].filter((x) => x.width > 1 && x.height > 1).map(crop).filter((x) => x.width > 1 && x.height > 1)
    if (!rects.length) continue
    // Text inside a sticky or fixed bar (a save bar, a sticky header) floats over scrolling content by design.
    let pinned = null
    for (let q = el; q && q !== rootEl; q = q.parentElement) { const pos = getComputedStyle(q).position; if (pos === "sticky" || pos === "fixed") { pinned = q; break } }
    texts.push({ t, el, rects, pinned })
    const words = t.split(/\s+/).length
    if (words >= 3 && rects.length >= words && rects.every((x) => x.width < 90)) problems.push(`one word per line: "${t.slice(0, 40)}"`)
  }
  for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++) {
    const A = texts[a], B = texts[b]
    if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el)) continue
    if (A.pinned !== B.pinned) continue // one floats over the other on purpose
    for (const ra of A.rects) for (const rb of B.rects) {
      const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top)
      if (w > 4 && h > 4 && w * h > 0.3 * Math.min(ra.width * ra.height, rb.width * rb.height)) { problems.push(`text overlaps: "${A.t.slice(0, 25)}" × "${B.t.slice(0, 25)}"`); a = b = texts.length; break }
    }
  }
  for (const el of rootEl.querySelectorAll("*")) {
    const cs = getComputedStyle(el)
    if (!/(hidden|clip)/.test(cs.overflowX) || cs.textOverflow === "ellipsis" || el.closest("[aria-hidden=true],.sr-only") || el.clientWidth <= 2 || cs.position === "absolute" && el.clientWidth <= 2) continue
    if (el.scrollWidth > el.clientWidth + 3 && el.clientWidth > 0 && (el.textContent ?? "").trim() && !el.querySelector("canvas,iframe,img,svg[width]")) {
      const lines = el.scrollWidth - el.clientWidth
      if (lines > 6) { problems.push(`clipped by ${lines}px: "${el.textContent.trim().slice(0, 30)}"`); if (problems.length > 12) break }
    }
  }
  return [...new Set(problems)].slice(0, 8)
}
