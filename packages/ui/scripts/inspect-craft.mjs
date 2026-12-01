// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// The Senova craft rules, measured in the page. `inspectCraft(opts)` runs inside the browser (page.evaluate) and
// returns { rule: [finding, ...] }. Each check measures what a person would see or feel, not which class was used,
// so a rule holds however a component is written. The rules and their reasons: docs/design/craft-rules.md.
// opts.rules limits the run to some rule ids; opts.mode is "light" | "dark" | "phone".

export function inspectCraft(opts = {}) {
  const want = (id) => !opts.rules || opts.rules.includes(id)
  const out = {}
  const add = (id, el, detail) => {
    const list = (out[id] ??= [])
    if (list.length < 12) list.push(`${describe(el)}${detail ? ` — ${detail}` : ""}`)
    else list.extra = (list.extra ?? 0) + 1
  }
  const all = [...document.querySelectorAll("#view-root *, body > #root *")].filter((e) => e instanceof HTMLElement)
  const root = document.querySelector("#view-root") ?? document.body

  function describe(el) {
    if (!el || !el.tagName || el === document.documentElement) return "page"
    const cls = (typeof el.className === "string" ? el.className : "").split(/\s+/).filter(Boolean).slice(0, 4).join(".")
    const label = el.getAttribute?.("aria-label") || (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 32)
    return `${el.tagName.toLowerCase()}${cls ? "." + cls : ""}${label ? ` "${label}"` : ""}`
  }
  const cs = (el, pseudo) => getComputedStyle(el, pseudo)
  const px = (v) => parseFloat(v) || 0
  function shown(el) {
    const r = el.getBoundingClientRect()
    if (r.width < 1 || r.height < 1) return false
    const s = cs(el)
    if (s.visibility === "hidden" || s.display === "none") return false
    // visually hidden (sr-only, react-aria hidden inputs)
    if ((r.width <= 2 || r.height <= 2) && (s.position === "absolute" || s.clip !== "auto" || s.clipPath !== "none")) return false
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      const t = cs(a)
      if (t.opacity === "0" || t.visibility === "hidden") return false
      if (a.getAttribute("aria-hidden") === "true" && a !== el) return false
      if (a.hasAttribute("inert")) return false
    }
    return true
  }

  /* ---- colour helpers ---- */
  const cvs = document.createElement("canvas"); cvs.width = cvs.height = 1
  const ctx = cvs.getContext("2d", { willReadFrequently: true })
  const cache = new Map()
  function rgba(c) {
    if (cache.has(c)) return cache.get(c)
    ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = "rgba(0,0,0,0)"; ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1)
    const d = ctx.getImageData(0, 0, 1, 1).data
    const v = [d[0], d[1], d[2], d[3] / 255]
    cache.set(c, v); return v
  }
  const over = (top, bottom) => { const a = top[3]; return [top[0] * a + bottom[0] * (1 - a), top[1] * a + bottom[1] * (1 - a), top[2] * a + bottom[2] * (1 - a), 1] }
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
  const pageBg = (() => { for (const e of [root, document.body, document.documentElement]) { const c = rgba(cs(e).backgroundColor); if (c[3] > 0.99) return c } return document.documentElement.classList.contains("dark") ? [20, 20, 20, 1] : [255, 255, 255, 1] })()
  /** The colour behind an element, or null when an image or gradient is behind it (unknown). */
  function backdrop(el) {
    const layers = []
    for (let a = el; a; a = a.parentElement) {
      const s = cs(a)
      if (s.backgroundImage !== "none" && a !== el) return null
      if (s.backgroundImage !== "none" && a === el) return null
      const c = rgba(s.backgroundColor)
      if (c[3] > 0) layers.push(c)
      if (c[3] > 0.99) break
    }
    let base = pageBg
    for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base)
    return base
  }
  const visibleBox = (s) => rgba(s.backgroundColor)[3] > 0.05 || s.backgroundImage !== "none" || (px(s.borderTopWidth) > 0 && rgba(s.borderTopColor)[3] > 0.05) || s.boxShadow !== "none"

  const INTERACTIVE = "button, a[href], [role=button], [role=tab], [role=menuitem], [role=menuitemcheckbox], [role=menuitemradio], [role=option], [role=checkbox], [role=radio], [role=switch], [role=link], [role=slider], input:not([type=hidden]), select, textarea, summary"
  const interactive = [...root.querySelectorAll(INTERACTIVE)].filter((e) => e instanceof HTMLElement)
  const disabled = (el) => el.closest("[disabled], [aria-disabled=true], [data-disabled]") !== null

  /* 1. concentric corners: a box sitting in its parent's curve takes the parent's radius minus the gap */
  if (want("concentric")) {
    for (const el of all) {
      if (el.closest("svg, [data-free-shape]")) continue // illustrations opt out: their shapes aren't containers
      const s = cs(el)
      if (!visibleBox(s) || !shown(el)) continue
      const r = el.getBoundingClientRect()
      if (r.width < 12 || r.height < 12) continue
      // a corner only shows if the box is filled, shadowed, or bordered on both sides that meet there
      const filled = rgba(s.backgroundColor)[3] > 0.05 || s.backgroundImage !== "none" || s.boxShadow !== "none"
      const edge = (side) => px(s[`border${side}Width`]) > 0 && rgba(s[`border${side}Color`])[3] > 0.05
      let p = el.parentElement
      while (p && p !== document.body && !visibleBox(cs(p))) p = p.parentElement
      if (!p || p === document.body || p === document.documentElement) continue
      const ps = cs(p), pr = p.getBoundingClientRect()
      const eff = (v, rect) => Math.min(px(v), rect.width / 2, rect.height / 2)
      const corners = [
        ["TopLeft", r.left - pr.left, r.top - pr.top],
        ["TopRight", pr.right - r.right, r.top - pr.top],
        ["BottomLeft", r.left - pr.left, pr.bottom - r.bottom],
        ["BottomRight", pr.right - r.right, pr.bottom - r.bottom],
      ]
      const parentPill = eff(ps.borderTopLeftRadius, pr) >= Math.min(pr.width, pr.height) / 2 - 0.5
      for (const [c, dx, dy] of corners) {
        if (!filled && !(edge(c.startsWith("Top") ? "Top" : "Bottom") && edge(c.endsWith("Left") ? "Left" : "Right"))) continue
        const R = eff(ps[`border${c}Radius`], pr)
        if (R < 6) continue
        const d = Math.max(dx, dy)
        if (dx < -0.5 || dy < -0.5 || d >= R - 0.5) continue // not inside the parent's curve
        if (Math.abs(dx - dy) > Math.max(2, R * 0.25)) continue // not tucked into the corner evenly
        const rr = eff(s[`border${c}Radius`], r)
        if (d <= 1 && ps.overflow !== "visible") continue // clipped by the parent: its own corner can't show
        const isCircle = rr >= Math.min(r.width, r.height) / 2 - 0.5
        if (isCircle && !parentPill) continue // round things (avatars, dots) read as round anywhere
        if (isCircle && Math.abs(pr.width - pr.height) < 1) continue // a dot on a round avatar is a badge, not a nested shape
        const expect = Math.max(0, R - d)
        if (expect < 2) continue // tucked so deep into the corner that no curve is left to match
        // "tight" (default): the gap is at most half the outer radius, where a mismatch shows plainly.
        // "strict": any shape inside the curve at all.
        if (opts.concentric !== "strict" && d > R / 2) continue
        if (Math.abs(rr - expect) > Math.max(1.5, R * 0.12)) { add("concentric", el, `${c} r ${rr.toFixed(1)} should be ${expect.toFixed(1)} (parent ${R.toFixed(1)} − gap ${d.toFixed(1)})`); break }
      }
    }
  }

  /* 2. steady numbers: figures that change or line up use tabular digits */
  if (want("tabular")) {
    for (const el of all) {
      const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim()
      if (!own) continue
      const digits = (own.match(/\d/g) ?? []).length
      const dense = own.replace(/\s/g, "")
      if (digits < 2 || digits / dense.length < 0.5 || own.length > 24) continue
      if (el.closest("svg, pre, code, kbd, .prose, p")) continue
      const s = cs(el)
      if (s.fontVariantNumeric.includes("tabular-nums") || /mono/i.test(s.fontFamily)) continue
      if (!shown(el)) continue
      add("tabular", el)
    }
  }

  /* 3. comfortable targets: 24 by 24 CSS px, or spaced so a 24px circle doesn't touch another target (WCAG 2.5.8) */
  if (want("targets")) {
    const boxes = interactive.filter(shown).map((e) => [e, e.getBoundingClientRect()])
    for (const [el, r] of boxes) {
      if (r.width >= 24 && r.height >= 24) continue
      if (el.tagName === "A" && el.closest("p, li, td, dd, blockquote") && (el.closest("p, li, td, dd, blockquote").textContent.trim().length > (el.textContent.trim().length + 8))) continue // inline link in a sentence
      const after = cs(el, "::after"), before = cs(el, "::before")
      const grows = (x) => x.content !== "none" && x.position === "absolute" && (px(x.top) < 0 || px(x.left) < 0 || px(x.inset) < 0)
      if (grows(after) || grows(before)) continue
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2
      const crowded = boxes.some(([o, q]) => o !== el && !o.contains(el) && !el.contains(o) && Math.hypot(Math.max(q.left - cx, 0, cx - q.right), Math.max(q.top - cy, 0, cy - q.bottom)) < 12)
      if (crowded) add("targets", el, `${r.width.toFixed(0)}×${r.height.toFixed(0)}`)
    }
  }

  /* 5. hover only where there is a mouse: :hover rules live inside @media (hover: hover) */
  if (want("hover")) {
    const seen = new Set()
    const walk = (rules, inHover) => {
      for (const rule of rules) {
        if (rule instanceof CSSMediaRule) walk(rule.cssRules, inHover || /hover:\s*hover|any-hover:\s*hover/.test(rule.conditionText))
        else if (rule.cssRules?.length && !(rule instanceof CSSStyleRule)) walk(rule.cssRules, inHover)
        else if (rule instanceof CSSStyleRule) {
          if (!inHover && /:hover/.test(rule.selectorText) && !seen.has(rule.selectorText)) {
            seen.add(rule.selectorText)
            // a rule that only resets (cursor) is harmless on touch
            const props = [...rule.style].filter((p) => p !== "cursor")
            if (props.length) (out.hover ??= []).length < 12 ? out.hover.push(rule.selectorText.slice(0, 120)) : (out.hover.extra = (out.hover.extra ?? 0) + 1)
          }
          if (rule.cssRules?.length) walk(rule.cssRules, inHover)
        }
      }
    }
    for (const sheet of document.styleSheets) { try { walk(sheet.cssRules, false) } catch {} }
  }

  /* 6. calm motion is measured by the runner (reduced-motion context) */
  if (want("motion")) {
    for (const a of document.getAnimations()) {
      const t = a.effect?.getComputedTiming?.()
      if (!t || a.playState !== "running") continue
      // fades and colour changes are the calm replacement for movement, so they may stay
      const props = new Set((a.effect.getKeyframes?.() ?? []).flatMap((k) => Object.keys(k)).filter((k) => !["offset", "easing", "composite", "computedOffset"].includes(k)))
      if (props.size && [...props].every((k) => /^(opacity|color|backgroundColor|background-color|borderColor|fill|stroke)$/.test(k))) continue
      if ((t.duration ?? 0) > 100 || t.iterations === Infinity && (t.duration ?? 0) > 20) add("motion", a.effect.target, `${a.animationName ?? a.constructor.name} ${Math.round(t.duration)}ms`)
    }
  }

  /* 7. no zoom on tap into fields: text fields at 16px or more on touch screens */
  if (want("field-size")) {
    for (const el of root.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]):not([type=file]):not([type=color]), textarea, select, [contenteditable=true]")) {
      if (!shown(el) || el.readOnly) continue
      const f = px(cs(el).fontSize)
      if (f < 16) add("field-size", el, `${f}px`)
    }
  }

  /* 8. instant taps and 25. no grey tap flash */
  if (want("touch-action") || want("tap-flash")) {
    for (const el of interactive) {
      if (!shown(el)) continue
      const s = cs(el)
      if (want("touch-action") && !/manipulation|none|pan/.test(s.touchAction)) add("touch-action", el, s.touchAction)
      if (want("tap-flash") && rgba(s.webkitTapHighlightColor)[3] > 0) add("tap-flash", el)
    }
  }

  /* 9. scroll stays put: inner scrollers don't hand their scroll to the page */
  if (want("overscroll")) {
    for (const el of all) {
      const s = cs(el)
      const y = /auto|scroll/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 2
      const x = /auto|scroll/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 2
      if (!x && !y) continue
      if ((y && s.overscrollBehaviorY === "auto") || (x && s.overscrollBehaviorX === "auto")) { if (shown(el)) add("overscroll", el, `${y ? "y" : ""}${x ? "x" : ""}`) }
    }
  }

  /* 10. steady page when a dialog opens: the scrollbar's space is always reserved */
  if (want("gutter") && cs(document.documentElement).scrollbarGutter !== "stable" && !cs(document.documentElement).scrollbarGutter.includes("stable")) add("gutter", document.documentElement, cs(document.documentElement).scrollbarGutter)

  /* 11. balanced headings, no lone last words */
  if (want("wrap")) {
    for (const el of root.querySelectorAll("h1, h2, h3, h4")) if (shown(el) && !/balance|pretty/.test(cs(el).textWrapStyle || cs(el).textWrap)) add("wrap", el, "heading wraps without balance")
    for (const el of root.querySelectorAll("p, li, dd, blockquote")) if (shown(el) && !/pretty|balance/.test(cs(el).textWrapStyle || cs(el).textWrap)) add("wrap", el, "paragraph without orphan control")
  }

  /* 12. readable line length: running text stays under about 85 characters a line */
  if (want("measure")) {
    for (const el of root.querySelectorAll("p, li, dd, blockquote")) {
      if (!shown(el)) continue
      const s = cs(el), lh = px(s.lineHeight) || px(s.fontSize) * 1.4
      const lines = Math.round(el.getBoundingClientRect().height / lh)
      if (lines < 3) continue
      const per = el.textContent.trim().length / lines
      if (per > 88) add("measure", el, `${Math.round(per)} chars a line`)
    }
  }

  /* 13. cut-off text can still be read in full */
  if (want("truncation")) {
    for (const el of all) {
      const s = cs(el)
      const clampV = s.webkitLineClamp && s.webkitLineClamp !== "none"
      const cut = (s.textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth + 1) || (clampV && el.scrollHeight > el.clientHeight + 1)
      if (!cut || !shown(el)) continue
      const named = [el, el.parentElement, el.parentElement?.parentElement].some((a) => a && (a.title || a.getAttribute("aria-label") || a.getAttribute("aria-description") || a.hasAttribute("data-tooltip")))
      const focusable = el.closest("a, button, [role=button], [role=option], [role=menuitem], [role=tab]")
      if (!named && !(focusable && (focusable.title || focusable.getAttribute("aria-label")))) add("truncation", el)
    }
  }

  /* 14. every picture described */
  if (want("alt")) for (const el of root.querySelectorAll("img")) if (!el.hasAttribute("alt") && !el.closest("[aria-hidden=true]")) add("alt", el, el.src.split("/").pop())

  /* 15. every icon button named */
  if (want("names")) {
    for (const el of interactive) {
      if (!shown(el) || ["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName)) continue
      const text = (el.innerText || el.textContent || "").trim()
      const named = text || el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.title || el.querySelector("img[alt]:not([alt=''])") || el.querySelector("svg title, [aria-label]:not(svg)")
      if (!named) add("names", el)
    }
  }

  /* 17. dark mode lifts surfaces: raised things are lighter than the page, never darker */
  if (want("elevation") && document.documentElement.classList.contains("dark")) {
    for (const el of all) {
      const s = cs(el)
      if (s.boxShadow === "none" || !shown(el)) continue
      const c = rgba(s.backgroundColor)
      if (c[3] < 0.9) continue
      const behind = backdrop(el.parentElement) ?? pageBg
      if (lum(c) + 0.004 < lum(behind)) add("elevation", el, "darker than what it sits on")
    }
  }

  /* 18. readable contrast: 4.5:1 for text, 3:1 for large text (WCAG 1.4.3) */
  if (want("contrast")) {
    for (const el of all) {
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
      if (!own || el.closest("svg, [aria-hidden=true]") || disabled(el)) continue
      if (!shown(el)) continue
      const s = cs(el)
      if (px(s.fontSize) < 6) continue
      let fg = rgba(s.color)
      if (s.webkitTextFillColor && rgba(s.webkitTextFillColor)[3] === 0) continue // gradient text
      let alpha = fg[3]
      for (let a = el; a && a !== document.body; a = a.parentElement) alpha *= parseFloat(cs(a).opacity)
      const bg = backdrop(el)
      if (!bg) continue
      const color = over([fg[0], fg[1], fg[2], alpha], bg)
      const large = px(s.fontSize) >= 24 || (px(s.fontSize) >= 18.66 && +s.fontWeight >= 700)
      const need = large ? 3 : 4.5
      const got = ratio(color, bg)
      if (got + 0.05 < need) add("contrast", el, `${got.toFixed(2)}:1, needs ${need}:1`)
    }
  }

  /* 20. brand-coloured native controls */
  if (want("accent")) for (const el of root.querySelectorAll("input[type=checkbox], input[type=radio], input[type=range], progress")) if (shown(el) && cs(el).accentColor === "auto") add("accent", el)

  /* 21. the right keyboard for the field */
  if (want("keyboard")) {
    for (const el of root.querySelectorAll("input")) {
      if (!shown(el) || ["checkbox", "radio", "range", "hidden", "file", "color", "submit", "button", "date", "time", "datetime-local", "month"].includes(el.type)) continue
      const lab = [el.name, el.id, el.placeholder, el.getAttribute("aria-label"), el.labels?.[0]?.textContent, document.getElementById(el.getAttribute("aria-labelledby") ?? "")?.textContent].filter(Boolean).join(" ").toLowerCase()
      const im = el.inputMode, ac = el.autocomplete, t = el.type
      if (/e-?mail/.test(lab) && t !== "email" && im !== "email") add("keyboard", el, "email field without the email keyboard")
      else if (/phone|mobile|\btel\b/.test(lab) && t !== "tel" && im !== "tel") add("keyboard", el, "phone field without the phone keyboard")
      else if (/\b(amount|price|qty|quantity|zip|postal|otp|pin|cvc|cvv|card number|code)\b/.test(lab) && !["numeric", "decimal", "tel"].includes(im) && !["number", "tel"].includes(t)) add("keyboard", el, "number field without a number keyboard")
      else if (/website|\burl\b/.test(lab) && t !== "url" && im !== "url") add("keyboard", el, "web address without the URL keyboard")
      if (t === "password" && !/password/.test(ac)) add("keyboard", el, "password without autocomplete")
    }
  }

  /* 22. links to a section land below the sticky header */
  if (want("anchors")) for (const el of root.querySelectorAll("h1[id], h2[id], h3[id], h4[id], section[id]")) if (shown(el) && px(cs(el).scrollMarginTop) < 8) add("anchors", el)

  /* 23. spacing on the 4px grid (2px half steps; 1px hairline nudges allowed) */
  if (want("grid")) {
    // padding and gaps only: margins resolve "auto" to odd numbers that nobody chose
    const props = ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "rowGap", "columnGap"]
    for (const el of all) {
      if (el.closest("svg")) continue
      const s = cs(el)
      for (const p of props) {
        const v = Math.abs(px(s[p]))
        if (v <= 1 || s[p] === "normal" || s[p] === "auto") continue
        if (Math.abs(v - Math.round(v / 2) * 2) > 0.26) { if (shown(el)) add("grid", el, `${p} ${+v.toFixed(2)}px`); break }
      }
    }
  }

  /* 24. big type sits tighter */
  if (want("tracking")) {
    for (const el of all) {
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && /\p{L}{3}/u.test(n.textContent))
      if (!own) continue
      const s = cs(el)
      if (px(s.fontSize) >= 30 && px(s.letterSpacing) >= 0 && !/mono/i.test(s.fontFamily) && shown(el)) add("tracking", el, `${px(s.fontSize)}px with ${s.letterSpacing} tracking`)
    }
  }

  const counts = {}
  for (const [k, v] of Object.entries(out)) counts[k] = v.length + (v.extra ?? 0)
  return { counts, items: Object.fromEntries(Object.entries(out).map(([k, v]) => [k, [...v]])) }
}
