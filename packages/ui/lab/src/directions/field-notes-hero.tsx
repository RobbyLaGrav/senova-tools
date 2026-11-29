// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Field Notes hero spot illustration: an open notebook with a tiny pipeline, one card circled by the agent, a pen and a
// sprig. Every line draws itself in once (CSS stroke animation, off under prefers-reduced-motion).
import * as React from "react"
import { rng, smooth, loopPath } from "./field-notes-ink"

function scribble(x0: number, x1: number, y: number, seed: number) {
  const r = rng(seed)
  const pts: [number, number][] = []
  for (let x = x0; x <= x1; x += 5) {
    const word = Math.sin(x * 0.09 + seed) > 0.85 ? 0 : 1
    pts.push([x, y + (Math.sin(x * 0.75 + seed) * 2.6 + (r() - 0.5) * 2.2) * word])
  }
  return smooth(pts)
}

const D = (s: number) => ({ "--fn-d": `${s}s` }) as React.CSSProperties

export function HeroIllustration() {
  const lines = React.useMemo(() => {
    const out: { d: string; delay: number }[] = []
    const rows: [number, number, number][] = [[18, 124, 98], [18, 168, 122], [18, 146, 146], [18, 96, 194], [18, 160, 218], [18, 114, 242]]
    rows.forEach(([a, b, y], i) => out.push({ d: scribble(a, b, y, i * 13 + 3), delay: 0.9 + i * 0.12 }))
    return out
  }, [])
  const loop = React.useMemo(() => loopPath(40, 30, 11, 9), [])
  const cols = [0, 1, 2, 3]
  return (
    <svg viewBox="0 0 600 520" className="fn-draw h-auto w-full" role="img" aria-hidden="true">
      {/* hand-cut paper shape behind */}
      <path d="M86 70 C190 22 380 30 498 66 C570 88 590 170 582 262 C574 380 540 470 410 492 C280 512 120 498 62 430 C8 366 12 132 86 70 Z" fill="var(--fn-sand)" />
      {/* sprig */}
      <g transform="translate(-6 -8)">
        <path className="d" pathLength={1} style={D(0.1)} d="M88 170 C84 120 92 70 128 18" fill="none" stroke="var(--fn-sage)" strokeWidth={2} strokeLinecap="round" />
        {[[96, 132, -40], [90, 104, 34], [104, 78, -48], [104, 58, 28], [118, 36, -56]].map(([x, y, a], i) => (
          <ellipse key={i} className="fn-fade-in" style={D(0.3 + i * 0.1)} cx={x + (a < 0 ? -12 : 12)} cy={y} rx={14} ry={6.5} transform={`rotate(${a} ${x + (a < 0 ? -12 : 12)} ${y})`} fill="var(--fn-sage-soft)" stroke="var(--fn-sage)" strokeWidth={1.6} />
        ))}
      </g>
      {/* notebook */}
      <g transform="translate(78 96) rotate(-3.5 220 150)">
        <path d="M-12 4 Q110 -14 220 0 Q330 -14 452 4 L456 304 Q330 292 220 306 Q110 292 -16 304 Z" fill="var(--fn-ink)" />
        <path d="M0 8 Q110 -6 220 6 Q330 -6 440 8 L440 290 Q330 278 220 292 Q110 278 0 290 Z" fill="var(--fn-paper-hi)" stroke="var(--fn-ink)" strokeWidth={1.6} />
        <path d="M220 6 Q223 150 220 292" stroke="var(--fn-ink)" strokeOpacity={0.35} strokeWidth={1.2} fill="none" />
        <path d="M200 10 Q214 150 206 286 L220 292 L220 6 Z" fill="var(--fn-ink)" opacity={0.05} />
        {Array.from({ length: 11 }, (_, i) => 52 + i * 24).filter((y) => y < 280).map((y) => (
          <g key={y} stroke="var(--fn-ink)" strokeOpacity={0.09} strokeWidth={1}>
            <line x1={14} x2={206} y1={y + 6} y2={y + 6} />
            <line x1={234} x2={426} y1={y + 6} y2={y + 6} />
          </g>
        ))}
        <line x1={34} x2={34} y1={16} y2={282} stroke="var(--fn-clay)" strokeOpacity={0.3} />
        {/* left page: the day, written out */}
        <text x={44} y={58} fill="var(--fn-ink)" style={{ font: "italic 30px var(--fn-serif)" }} className="fn-fade-in" >Today</text>
        <text x={44} y={76} fill="var(--fn-ink-3)" style={{ font: "9.5px var(--fn-mono)", letterSpacing: ".06em" }} className="fn-fade-in">SAT 29 NOV · 09:12</text>
        <rect x={40} y={136} width={112} height={14} rx={5} fill="var(--fn-hl)" className="fn-fade-in" style={D(1.9)} transform="rotate(-1 96 143)" />
        {lines.map((l, i) => (
          <path key={i} className="d" pathLength={1} style={D(l.delay)} d={l.d} transform="translate(26 0)" fill="none" stroke="var(--fn-ink)" strokeOpacity={0.72} strokeWidth={1.4} strokeLinecap="round" />
        ))}
        {/* right page: a pocket pipeline */}
        {cols.map((c) => (
          <g key={c} transform={`translate(${244 + c * 47} 40)`}>
            <line x1={0} x2={38} y1={8} y2={8} stroke="var(--fn-ink)" strokeOpacity={0.5} strokeWidth={1.2} />
            {Array.from({ length: c === 3 ? 1 : 2 }, (_, k) => (
              <rect key={k} x={0} y={18 + k * 36 + (c === 3 ? 36 : 0)} width={38} height={28} rx={2} fill={c === 3 ? "var(--fn-sage-soft)" : "var(--fn-paper)"} stroke="var(--fn-ink)" strokeOpacity={0.55} strokeWidth={1.1} transform={`rotate(${((c * 3 + k) % 3) - 1} 19 ${32 + k * 36})`} />
            ))}
          </g>
        ))}
        <rect x={385} y={58} width={38} height={28} rx={2} fill="none" stroke="var(--fn-clay)" strokeWidth={1.2} strokeDasharray="3 3" className="fn-fade-in" style={D(2.6)} />
        <g transform="translate(338 58)">
          <path className="d" pathLength={1} style={D(1.6)} d={loop} fill="none" stroke="var(--fn-clay)" strokeWidth={2} strokeLinecap="round" />
        </g>
        <path className="d" pathLength={1} style={D(2.2)} d="M372 52 C384 30 400 30 404 52" fill="none" stroke="var(--fn-clay)" strokeWidth={1.8} strokeLinecap="round" />
        <path className="d" pathLength={1} style={D(2.5)} d="M397 46 L404 53 L409 44" fill="none" stroke="var(--fn-clay)" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
        <text x={258} y={176} fill="var(--fn-clay)" className="fn-fade-in" style={{ font: "500 23px var(--fn-hand)", ...D(2.8) }}>signed at 08:12,</text>
        <text x={258} y={200} fill="var(--fn-clay)" className="fn-fade-in" style={{ font: "500 23px var(--fn-hand)", ...D(3) }}>move it to Won?</text>
        <path className="d" pathLength={1} style={D(3.4)} d="M262 222 C300 226 340 220 384 224" fill="none" stroke="var(--fn-clay)" strokeWidth={1.4} strokeLinecap="round" />
        <path className="d" pathLength={1} style={D(3.6)} d="M392 252 C396 256 399 261 401 266 C407 252 415 242 426 234" fill="none" stroke="var(--fn-sage)" strokeWidth={2.4} strokeLinecap="round" />
      </g>
      {/* pen */}
      <g transform="translate(372 470) rotate(-34)" className="fn-fade-in" style={D(0.5)}>
        <path d="M0 -6.5 C-14 -4 -30 -1.2 -40 0 C-30 1.2 -14 4 0 6.5 Z" fill="#c8a165" stroke="var(--fn-ink)" strokeWidth={1.3} />
        <line x1={-36} x2={-8} y1={0} y2={0} stroke="var(--fn-ink)" strokeWidth={1} />
        <rect x={0} y={-10} width={70} height={20} rx={4} fill="var(--fn-ink)" />
        <rect x={70} y={-11} width={96} height={22} rx={9} fill="#3a2f29" />
        <rect x={68} y={-11} width={6} height={22} fill="#c8a165" />
        <path d="M100 -11 L100 -15 C100 -18 150 -18 150 -15 L150 -11" fill="none" stroke="#c8a165" strokeWidth={2.4} />
      </g>
      {/* the agent's mark, in the margin */}
      <g transform="translate(528 112)" className="fn-fade-in" style={D(3.2)}>
        <g stroke="var(--fn-clay)" strokeWidth={2.4} strokeLinecap="round" fill="none" transform="scale(1.3)">
          <path d="M12 3.2 C12.2 6.4 12.1 8.6 12 10.3" /><path d="M20.3 9.3 C17.6 10.2 15.4 10.9 13.7 11.5" />
          <path d="M17.3 19.6 C15.6 17.2 14.4 15.4 13.2 13.6" /><path d="M6.6 19.7 C8.3 17.3 9.5 15.4 10.7 13.7" />
          <path d="M3.6 9.4 C6.4 10.2 8.5 10.9 10.3 11.6" />
        </g>
        <circle cx={15.6} cy={15.6} r={2.2} fill="var(--fn-clay)" />
      </g>
    </svg>
  )
}
