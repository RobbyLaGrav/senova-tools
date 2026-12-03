var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

/*
 * Senova Spots: animated spot illustrations drawn in the Senova Icons language
 * (soft geometric strokes, round caps, soft corners, a duotone tint layer).
 * 160 × 160 grid. Colour comes only from currentColor (the tone) and theme tokens.
 *
 * Paint classes (scoped to .snv-spot):
 *   k  ink stroke        kc tone stroke       ks soft stroke      kp card-coloured stroke
 *   p  card fill         t / t2 tone tints    f  tone fill        m  muted fill
 *   mf soft dot fill     bg backdrop tint     sh ground shadow
 * Motion classes: a-* (only run when data-animate is set and motion is allowed).
 */

const CSS = \`
.snv-spot{overflow:visible}
.snv-spot .k{stroke:var(--color-foreground);stroke-opacity:.72}
.snv-spot .kc{stroke:currentColor}
.snv-spot .ks{stroke:var(--color-muted-foreground);stroke-opacity:.42}
.snv-spot .kp{stroke:var(--color-card)}
.snv-spot .p{fill:var(--color-card)}
.snv-spot .t{fill:currentColor;fill-opacity:.16}
.snv-spot .t2{fill:currentColor;fill-opacity:.34}
.snv-spot .f{fill:currentColor}
.snv-spot .m{fill:var(--color-muted)}
.snv-spot .mf{fill:var(--color-muted-foreground);fill-opacity:.45}
.snv-spot .bg{fill:currentColor;fill-opacity:.09}
.snv-spot .sh{fill:var(--color-foreground);fill-opacity:.07}
.snv-spot .w2{stroke-width:2}
.snv-spot .w3{stroke-width:3}
.snv-spot .w4{stroke-width:4}
.snv-spot .dash{stroke-dasharray:4 5}
.snv-spot .a-draw{stroke-dasharray:1}
.snv-spot [class*="a-"]{transform-box:fill-box;transform-origin:center}
.snv-spot .a-orbit,.snv-spot .a-orbit2,.snv-spot .a-hand{transform-box:view-box;transform-origin:80px 80px}
.snv-spot .a-grow{transform-origin:50% 100%}
.snv-spot .a-fill{transform-origin:0 50%}
.snv-spot .a-swing{transform-origin:0 50%}
.snv-spot .a-flicker{transform-origin:50% 0}
.snv-spot[data-animate] [class*="a-"]{animation-fill-mode:both;animation-timing-function:ease-in-out;animation-iteration-count:infinite}
.snv-spot[data-animate] .a-float{animation-name:snv-float;animation-duration:4.5s}
.snv-spot[data-animate] .a-shd{animation-name:snv-shd;animation-duration:4.5s}
.snv-spot[data-animate] .a-sway{animation-name:snv-sway;animation-duration:5s}
.snv-spot[data-animate] .a-tw{animation-name:snv-tw;animation-duration:3s}
.snv-spot[data-animate] .a-spin{animation-name:snv-spin;animation-duration:12s;animation-timing-function:linear}
.snv-spot[data-animate] .a-spinr{animation-name:snv-spin;animation-duration:8s;animation-timing-function:linear;animation-direction:reverse}
.snv-spot[data-animate] .a-hand{animation-name:snv-spin;animation-duration:6s;animation-timing-function:linear}
.snv-spot[data-animate] .a-draw{animation-name:snv-draw;animation-duration:4.5s}
.snv-spot[data-animate] .a-ping{animation-name:snv-ping;animation-duration:3s;animation-timing-function:ease-out}
.snv-spot[data-animate] .a-glide{animation-name:snv-glide;animation-duration:5s}
.snv-spot[data-animate] .a-blink{animation-name:snv-blink;animation-duration:1.1s;animation-timing-function:steps(1)}
.snv-spot[data-animate] .a-sweep{animation-name:snv-sweep;animation-duration:5.5s}
.snv-spot[data-animate] .a-breathe{animation-name:snv-breathe;animation-duration:3s}
.snv-spot[data-animate] .a-grow{animation-name:snv-grow;animation-duration:4s}
.snv-spot[data-animate] .a-flow{animation-name:snv-flow;animation-duration:3s;animation-timing-function:linear}
.snv-spot[data-animate] .a-swing{animation-name:snv-swing;animation-duration:5s}
.snv-spot[data-animate] .a-zz{animation-name:snv-zz;animation-duration:3.6s;animation-timing-function:ease-out}
.snv-spot[data-animate] .a-typing{animation-name:snv-typing;animation-duration:1.8s}
.snv-spot[data-animate] .a-travel{animation-name:snv-travel;animation-duration:2.7s;animation-timing-function:linear}
.snv-spot[data-animate] .a-orbit{animation-name:snv-spin;animation-duration:9s;animation-timing-function:linear}
.snv-spot[data-animate] .a-orbit2{animation-name:snv-spin;animation-duration:14s;animation-timing-function:linear;animation-direction:reverse}
.snv-spot[data-animate] .a-flicker{animation-name:snv-flicker;animation-duration:.9s;animation-direction:alternate}
.snv-spot[data-animate] .a-drift{animation-name:snv-drift;animation-duration:4s}
.snv-spot[data-animate] .a-jitter{animation-name:snv-jitter;animation-duration:3.2s}
.snv-spot[data-animate] .a-shake{animation-name:snv-shake;animation-duration:4.5s}
.snv-spot[data-animate] .a-rise{animation-name:snv-rise;animation-duration:2.8s}
.snv-spot[data-animate] .a-burst{animation-name:snv-burst;animation-duration:2.8s}
.snv-spot[data-animate] .a-slide{animation-name:snv-slide;animation-duration:4.5s}
.snv-spot[data-animate] .a-fill{animation-name:snv-fill;animation-duration:4.5s}
.snv-spot[data-animate] .a-roll{animation-name:snv-roll;animation-duration:3s}
.snv-spot[data-animate] .a-pulse{animation-name:snv-pulse;animation-duration:3s}
.snv-spot[data-animate] .a-ring{animation-name:snv-ring;animation-duration:5s}
.snv-spot .d1{animation-delay:-.75s!important}.snv-spot .d2{animation-delay:-1.5s!important}
.snv-spot .d3{animation-delay:-2.25s!important}.snv-spot .d4{animation-delay:-3s!important}
.snv-spot .s1{animation-delay:.3s!important}.snv-spot .s2{animation-delay:.6s!important}
@keyframes snv-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes snv-shd{0%,100%{transform:scaleX(1);opacity:1}50%{transform:scaleX(.8);opacity:.55}}
@keyframes snv-sway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
@keyframes snv-tw{0%,100%{transform:scale(.5);opacity:.3}50%{transform:scale(1);opacity:1}}
@keyframes snv-spin{to{transform:rotate(360deg)}}
@keyframes snv-draw{0%{stroke-dashoffset:1;opacity:1}40%{stroke-dashoffset:0}90%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
@keyframes snv-ping{0%{transform:scale(.75);opacity:.7}80%,100%{transform:scale(1.55);opacity:0}}
@keyframes snv-glide{0%,100%{transform:translate(-3px,3px) rotate(-2deg)}50%{transform:translate(4px,-4px) rotate(2deg)}}
@keyframes snv-blink{0%{opacity:1}50%{opacity:0}}
@keyframes snv-sweep{0%,100%{transform:translate(0,0)}25%{transform:translate(6px,-4px)}50%{transform:translate(0,-8px)}75%{transform:translate(-6px,-4px)}}
@keyframes snv-breathe{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes snv-grow{0%,100%{transform:scaleY(.6)}50%{transform:scaleY(1)}}
@keyframes snv-flow{to{stroke-dashoffset:-36}}
@keyframes snv-swing{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.78)}}
@keyframes snv-zz{0%{transform:translate(0,4px);opacity:0}30%{opacity:1}100%{transform:translate(7px,-10px);opacity:0}}
@keyframes snv-typing{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-3px);opacity:1}}
@keyframes snv-travel{0%{transform:translateX(0);opacity:0}20%,75%{opacity:1}100%{transform:translateX(16px);opacity:0}}
@keyframes snv-flicker{from{transform:scaleY(1)}to{transform:scaleY(.78)}}
@keyframes snv-drift{0%,100%{transform:translate(0,0) rotate(0)}50%{transform:translate(2px,5px) rotate(24deg)}}
@keyframes snv-jitter{0%,100%{transform:translateX(0)}50%{transform:translateX(-4px)}}
@keyframes snv-shake{0%,70%,100%{transform:rotate(0)}75%{transform:rotate(-6deg)}80%{transform:rotate(5deg)}85%{transform:rotate(-3deg)}90%{transform:rotate(2deg)}}
@keyframes snv-rise{0%{transform:translateY(6px);opacity:0}30%,70%{opacity:1}100%{transform:translateY(-6px);opacity:0}}
@keyframes snv-burst{0%,100%{transform:scale(.92);opacity:.45}50%{transform:scale(1.06);opacity:1}}
@keyframes snv-slide{0%,100%{transform:translateX(0)}50%{transform:translateX(var(--dx))}}
@keyframes snv-fill{0%,100%{transform:scaleX(1)}50%{transform:scaleX(var(--sx))}}
@keyframes snv-roll{0%,100%{transform:translate(-3px,0)}25%{transform:translate(0,-2px)}50%{transform:translate(3px,0)}75%{transform:translate(0,-2px)}}
@keyframes snv-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
@keyframes snv-ring{0%,62%,100%{transform:rotate(0)}66%{transform:rotate(9deg)}72%{transform:rotate(-8deg)}78%{transform:rotate(5deg)}84%{transform:rotate(-2deg)}}
@media (prefers-reduced-motion:reduce){.snv-spot *{animation:none!important}}
\`

/* ---------- geometry helpers (pure) ---------- */

const r1 = (n: number) => Math.round(n * 10) / 10

function gearPath(cx: number, cy: number, r: number, teeth: number, depth = r * 0.22) {
  const step = (Math.PI * 2) / teeth
  const ri = r - depth
  const pts: string[] = []
  for (let i = 0; i < teeth; i++) {
    const a = i * step
    for (const [off, rad] of [[-0.28, ri], [-0.14, r], [0.14, r], [0.28, ri]] as const) {
      const ang = a + off * step
      pts.push(\`\${r1(cx + Math.cos(ang) * rad)} \${r1(cy + Math.sin(ang) * rad)}\`)
    }
  }
  return \`M\${pts.join("L")}Z\`
}

function starPath(cx: number, cy: number, r: number, inner = 0.48) {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5
    const rad = i % 2 ? r * inner : r
    pts.push(\`\${r1(cx + Math.cos(ang) * rad)} \${r1(cy + Math.sin(ang) * rad)}\`)
  }
  return \`M\${pts.join("L")}Z\`
}

function sparklePath(x: number, y: number, r: number) {
  const q = r * 0.16
  return \`M\${x} \${y - r}Q\${r1(x + q)} \${r1(y - q)} \${x + r} \${y}Q\${r1(x + q)} \${r1(y + q)} \${x} \${y + r}Q\${r1(x - q)} \${r1(y + q)} \${x - r} \${y}Q\${r1(x - q)} \${r1(y - q)} \${x} \${y - r}Z\`
}

/* ---------- shared pieces ---------- */

function Sparkle({ x, y, r, d = "", c = "f" }: { x: number; y: number; r: number; d?: string; c?: string }) {
  return <path className={cn(c, "a-tw", d)} d={sparklePath(x, y, r)} />
}

function Dot({ x, y, r = 2.5, c = "f", a = "a-tw", d = "" }: { x: number; y: number; r?: number; c?: string; a?: string; d?: string }) {
  return <circle className={cn(c, a, d)} cx={x} cy={y} r={r} />
}

function Shadow({ y = 130, rx = 28 }: { y?: number; rx?: number }) {
  return <ellipse className="sh a-shd" cx={80} cy={y} rx={rx} ry={4} />
}

function Circle({ r = 60, cy = 80 }: { r?: number; cy?: number }) {
  return <circle className="bg" cx={80} cy={cy} r={r} />
}
function Squircle() {
  return <rect className="bg" x={22} y={22} width={116} height={116} rx={42} />
}
function Blob() {
  return <path className="bg" d="M84 22c25 1 47 16 52 41 6 26-5 51-27 64-22 12-55 12-74-5-17-16-19-44-8-65C37 37 59 21 84 22z" />
}

/** A person glyph sitting inside an avatar circle of radius r. */
function Person({ cx, cy, r, c = "k" }: { cx: number; cy: number; r: number; c?: string }) {
  return (
    <>
      <circle className={c} cx={cx} cy={r1(cy - r * 0.2)} r={r1(r * 0.27)} />
      <path className={c} d={\`M\${r1(cx - r * 0.5)} \${r1(cy + r * 0.6)}a\${r1(r * 0.5)} \${r1(r * 0.42)} 0 0 1 \${r1(r)} 0\`} />
    </>
  )
}

function Check({ d, c = "kp", w = "w3", a = "a-draw", s = "" }: { d: string; c?: string; w?: string; a?: string; s?: string }) {
  return <path className={cn(c, w, a, s)} d={d} pathLength={1} />
}

/* ---------- illustrations ---------- */

function EmptyInboxArt() {
  return (
    <>
      <Circle />
      <g className="a-float">
        <rect className="ks dash w2" x={60} y={28} width={40} height={28} rx={6} />
        <path className="ks w2" d="M64 34l16 11 16-11" />
      </g>
      <path className="p k" d="M50 66h60l12 26v18a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8V92z" />
      <path className="t" d="M38 92h22l5 9h30l5-9h22v18a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8z" />
      <path className="k" d="M38 92h22l5 9h30l5-9h22" />
      <path className="ks w2" d="M57 76h46" />
      <Sparkle x={124} y={46} r={7} />
      <Sparkle x={36} y={50} r={4.5} d="d2" />
      <Dot x={118} y={128} r={2.5} d="d3" />
    </>
  )
}

function NoResultsArt() {
  return (
    <>
      <Blob />
      <rect className="p ks w2" x={34} y={40} width={58} height={74} rx={9} />
      <path className="ks w3" d="M46 56h26M46 68h34M46 80h18" />
      <g className="a-sweep">
        <circle className="p k" cx={90} cy={84} r={24} />
        <circle className="t" cx={90} cy={84} r={24} />
        <path className="kc w3" d="M77 76a15 15 0 0 1 11-7" />
        <circle className="mf" cx={81} cy={89} r={2.4} />
        <circle className="mf" cx={90} cy={89} r={2.4} />
        <circle className="mf" cx={99} cy={89} r={2.4} />
        <rect className="f" x={109} y={98} width={10} height={30} rx={5} transform="rotate(-45 114 113)" />
      </g>
      <Sparkle x={126} y={42} r={6} />
      <Dot x={30} y={124} r={2.5} d="d2" />
    </>
  )
}

function NoDataArt() {
  return (
    <>
      <Squircle />
      <rect className="p k" x={34} y={40} width={92} height={78} rx={12} />
      <path className="ks w3" d="M46 54h22" />
      <circle className="t2" cx={112} cy={54} r={4} />
      {[
        [50, 20],
        [66, 34],
        [82, 24],
        [98, 42],
      ].map(([x, h], i) => (
        <rect key={x} className={cn("m a-breathe", ["", "d1", "d2", "d3"][i])} x={x} y={104 - h} width={11} height={h} rx={3.5} />
      ))}
      <path className="ks w2" d="M44 106h72" />
      <path className="kc w2 dash a-flow" d="M48 90c10 0 14-8 24-8s14 6 24 6 12-6 18-8" />
      <Sparkle x={130} y={36} r={6.5} />
      <Sparkle x={30} y={112} r={4} d="d2" />
    </>
  )
}

function EmptyFolderArt() {
  return (
    <>
      <Circle />
      <Shadow y={128} rx={34} />
      <g className="a-float">
        <path className="t k" d="M38 54a7 7 0 0 1 7-7h18c2 0 3.6.8 4.9 2.2L74 56h41a7 7 0 0 1 7 7v45a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8z" />
        <rect className="p ks w2" x={50} y={50} width={52} height={30} rx={5} transform="rotate(-6 76 65)" />
        <path className="p k" d="M38 75a7 7 0 0 1 7-7h70a7 7 0 0 1 7 7v33a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8z" />
        <path className="ks w3" d="M70 92h20" />
      </g>
      <Sparkle x={124} y={40} r={6.5} />
      <Sparkle x={36} y={36} r={4} d="d2" />
    </>
  )
}

function EmptyCartArt() {
  return (
    <>
      <Blob />
      <Shadow y={124} rx={34} />
      <g className="a-roll">
        <path className="t" d="M48 62h66l-9 32H56z" />
        <path className="k" d="M30 50h10c2 0 3.6 1.3 4 3.2L54 94c.4 2 2 3 4 3h46" />
        <path className="k" d="M47 62h66c1.4 0 2.4 1.3 2 2.7l-8 27" />
        <path className="ks w2" d="M68 70v16M86 70v16" />
        <circle className="p k" cx={60} cy={110} r={6} />
        <circle className="p k" cx={100} cy={110} r={6} />
      </g>
      <g className="a-float">
        <circle className="f" cx={112} cy={38} r={10} />
        <path className="kp w3" d="M112 33v10M107 38h10" />
      </g>
      <Sparkle x={38} y={34} r={5} d="d2" />
    </>
  )
}

function NoNotificationsArt() {
  return (
    <>
      <Circle />
      <g className="a-ring" style={{ transformOrigin: "50% 0" }}>
        <path className="k" d="M80 42v6" />
        <path className="p k" d="M56 74a24 24 0 0 1 48 0c0 18 7 24 8 26H48c1-2 8-8 8-26z" />
        <path className="t" d="M50.5 94h59c1.2 2.6 2.2 5.2 2.5 6H48c.3-.8 1.3-3.4 2.5-6z" />
        <path className="kc w3" d="M66 70a15 15 0 0 1 9-12" />
        <path className="k" d="M71 109a9.5 9.5 0 0 0 18 0" />
      </g>
      <path className="kc w2 a-zz" d="M106 46h8l-8 8h8" />
      <path className="kc w2 a-zz d2" d="M118 32h6l-6 6h6" />
      <Sparkle x={36} y={54} r={4.5} d="d1" />
      <Dot x={42} y={120} r={2.5} d="d3" />
    </>
  )
}

function NoMessagesArt() {
  return (
    <>
      <Squircle />
      <path className="t k" d="M86 72h26a12 12 0 0 1 12 12v12a12 12 0 0 1-12 12h-1v9l-11-9H86a12 12 0 0 1-12-12V84a12 12 0 0 1 12-12z" />
      <path className="p k" d="M48 42h40a14 14 0 0 1 14 14v18a14 14 0 0 1-14 14H60l-12 10v-10.1A14 14 0 0 1 34 74V56a14 14 0 0 1 14-14z" />
      <circle className="f a-typing" cx={56} cy={65} r={3.5} />
      <circle className="f a-typing s1" cx={68} cy={65} r={3.5} />
      <circle className="f a-typing s2" cx={80} cy={65} r={3.5} />
      <Sparkle x={122} y={44} r={6.5} />
      <Dot x={38} y={118} r={2.5} d="d2" />
    </>
  )
}

function NoTasksArt() {
  return (
    <>
      <Circle />
      <rect className="p k" x={44} y={38} width={72} height={84} rx={11} />
      <rect className="t k" x={64} y={31} width={32} height={13} rx={5} />
      {[62, 82, 102].map((y, i) => (
        <g key={y}>
          <circle className="f" cx={60} cy={y} r={7} />
          <Check d={\`M56.5 \${y}l2.5 2.5 4.5-5\`} w="w2" s={["", "s1", "s2"][i]} />
          <path className="ks w3" d={\`M74 \${y}h\${[28, 22, 26][i]}\`} />
        </g>
      ))}
      <Sparkle x={126} y={42} r={6.5} />
      <Sparkle x={32} y={104} r={4.5} d="d2" />
    </>
  )
}

function NoContactsArt() {
  return (
    <>
      <Blob />
      <rect className="ks dash w2" x={50} y={34} width={78} height={60} rx={10} />
      <rect className="p k" x={34} y={46} width={80} height={62} rx={11} />
      <circle className="t" cx={58} cy={72} r={13} />
      <Person cx={58} cy={74} r={13} />
      <path className="ks w3" d="M82 68h20M82 80h14" />
      <path className="ks w2" d="M46 96h20" />
      <circle className="f a-ping" cx={116} cy={106} r={11} opacity={0} />
      <circle className="f" cx={116} cy={106} r={11} />
      <path className="kp w3" d="M116 101v10M111 106h10" />
      <Sparkle x={34} y={34} r={4.5} d="d2" />
    </>
  )
}

function NoFilesUploadArt() {
  return (
    <>
      <Circle r={62} />
      <rect className="p" x={30} y={38} width={100} height={84} rx={16} />
      <rect className="kc w2 dash a-flow" x={30} y={38} width={100} height={84} rx={16} />
      <rect className="p ks w2" x={42} y={50} width={22} height={28} rx={4} transform="rotate(-12 53 64)" />
      <rect className="p ks w2" x={96} y={50} width={22} height={28} rx={4} transform="rotate(12 107 64)" />
      <g className="a-float">
        <circle className="f" cx={80} cy={76} r={16} />
        <path className="kp w3" d="M80 84V68m-6.5 6.5L80 68l6.5 6.5" />
      </g>
      <path className="ks w3" d="M64 104h32" />
      <Sparkle x={130} y={30} r={5.5} />
    </>
  )
}

function NoCalendarEventsArt() {
  return (
    <>
      <Squircle />
      <Shadow y={130} rx={34} />
      <g className="a-float">
        <rect className="p k" x={36} y={42} width={88} height={78} rx={12} />
        <path className="t" d="M36 54a12 12 0 0 1 12-12h64a12 12 0 0 1 12 12v8H36z" />
        <path className="k" d="M36 62h88" />
        <path className="k" d="M60 35v13M100 35v13" />
        {[76, 90, 104].map((y) =>
          [52, 66, 80, 94, 108].map((x) =>
            x === 94 && y === 90 ? null : <circle key={\`\${x}\${y}\`} className="mf" cx={x} cy={y} r={2.2} />,
          ),
        )}
        <circle className="f a-ping" cx={94} cy={90} r={6} opacity={0} />
        <circle className="kc w2 dash" cx={94} cy={90} r={6} strokeDasharray="3 3" />
      </g>
      <Sparkle x={132} y={38} r={6} />
      <Dot x={28} y={60} r={2.5} d="d2" />
    </>
  )
}

function NoConnectionArt() {
  return (
    <>
      <Circle />
      <g transform="translate(0 -6)">
        <path className="ks w4 dash a-breathe d2" d="M46.1 74.1a48 48 0 0 1 67.8 0" />
        <path className="ks w4 dash a-breathe d1" d="M57.4 85.4a32 32 0 0 1 45.2 0" />
        <path className="k w4" d="M68.7 96.7a16 16 0 0 1 22.6 0" />
        <circle className="k p" cx={80} cy={110} r={5} />
        <circle className="f" cx={110} cy={110} r={13} />
        <circle className="kp w3" cx={110} cy={110} r={13} />
        <path className="kp w3" d="M105 105l10 10M115 105l-10 10" />
      </g>
      <Sparkle x={36} y={44} r={4.5} d="d3" />
      <Dot x={126} y={50} r={2.5} />
    </>
  )
}

function Error404Art() {
  return (
    <>
      <Blob />
      <path className="ks w3 dash a-flow" d="M24 124c18-7 30-7 42-2" />
      <path className="ks w3 dash a-flow" d="M98 122c14 4 26 4 38-2" />
      <ellipse className="sh" cx={80} cy={123} rx={16} ry={3.5} />
      <path className="k w3" d="M80 52v70" />
      <g className="a-sway" style={{ transformOrigin: "0 50%" }}>
        <path className="p k" d="M84 46h28l10 10-10 10H84a4 4 0 0 1-4-4V50a4 4 0 0 1 4-4z" />
        <path className="ks w3" d="M90 56h16" />
      </g>
      <path className="t k" d="M76 74H48L38 84l10 10h28a4 4 0 0 0 4-4V78a4 4 0 0 0-4-4z" />
      <path className="ks w3" d="M54 84h16" />
      <circle className="p k" cx={80} cy={48} r={4} />
      <path className="kc w3" d="M114 98a6 6 0 1 1 8.4 5.5c-1.6.7-2.4 1.8-2.4 3.5v1" />
      <circle className="f" cx={120} cy={114.5} r={1.9} />
      <Sparkle x={42} y={44} r={5} />
    </>
  )
}

function Error500Art() {
  return (
    <>
      <Squircle />
      <path className="k" d="M20 108c14 0 18-28 36-28" />
      <g className="a-jitter">
        <rect className="p k" x={54} y={68} width={22} height={24} rx={6} />
        <path className="k" d="M76 74h8M76 86h8" />
        <path className="ks w2" d="M61 76v8" />
      </g>
      <rect className="t k" x={98} y={64} width={26} height={32} rx={7} />
      <path className="k w3" d="M105 74.5h3M105 85.5h3" />
      <path className="k" d="M124 80c10 0 12 20 22 20" />
      <path className="kc w3 a-tw" d="M92 52l-4 7h7l-4 7" />
      <Dot x={86} y={104} r={2.4} d="d1" />
      <Dot x={96} y={108} r={1.8} d="d3" />
      <Sparkle x={40} y={44} r={4.5} d="d2" />
    </>
  )
}

function AccessDeniedArt() {
  return (
    <>
      <Circle />
      <circle className="ks w2 dash a-spin" cx={80} cy={82} r={50} strokeDasharray="2 7" />
      <g className="a-shake" style={{ transformOrigin: "50% 0" }}>
        <path className="k w4" d="M64 76V64a16 16 0 0 1 32 0v12" />
        <rect className="p k" x={50} y={74} width={60} height={46} rx={11} />
        <rect className="t" x={50} y={74} width={60} height={46} rx={11} />
        <circle className="f" cx={80} cy={93} r={5.5} />
        <path className="kc w4" d="M80 96v8" />
      </g>
      <Sparkle x={122} y={46} r={6} />
      <Dot x={38} y={52} r={2.5} d="d2" />
    </>
  )
}

const GEAR_BIG = gearPath(64, 74, 27, 10)
const GEAR_SMALL = gearPath(103, 47, 15, 8)

function MaintenanceArt() {
  return (
    <>
      <Blob />
      <g className="a-spin">
        <path className="p k" d={GEAR_BIG} />
      </g>
      <circle className="t k" cx={64} cy={74} r={9} />
      <g className="a-spinr">
        <path className="t k" d={GEAR_SMALL} />
      </g>
      <circle className="p k" cx={103} cy={47} r={4.5} />
      <g className="a-sway">
        <g transform="rotate(45 106 102)">
          <rect className="f" x={101.5} y={102} width={9} height={30} rx={4.5} />
          <path className="p k" d="M100 84.8V92h12v-7.2A11 11 0 1 1 100 84.8z" />
        </g>
      </g>
      <Sparkle x={130} y={70} r={5} d="d2" />
      <Dot x={34} y={116} r={2.5} />
    </>
  )
}

function ComingSoonArt() {
  return (
    <>
      <Squircle />
      <g className="a-sway">
        <rect className="t k" x={50} y={34} width={60} height={9} rx={4.5} />
        <rect className="t k" x={50} y={117} width={60} height={9} rx={4.5} />
        <path className="p k" d="M58 43h44c0 20-16 24-16 37s16 17 16 37H58c0-20 16-24 16-37S58 63 58 43z" />
        <path className="t2" d="M64 52h32c-2.5 8-10 12-16 17-6-5-13.5-9-16-17z" />
        <path className="f" d="M64 112c3-7 9-11 16-13 7 2 13 6 16 13z" />
        <path className="kc w2 a-flow" d="M80 74v26" strokeDasharray="3 4" />
      </g>
      <Sparkle x={126} y={52} r={6} />
      <Sparkle x={34} y={100} r={4.5} d="d2" />
    </>
  )
}

const RAYS = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4 + Math.PI / 8
  return \`M\${r1(80 + Math.cos(a) * 44)} \${r1(80 + Math.sin(a) * 44)}L\${r1(80 + Math.cos(a) * 52)} \${r1(80 + Math.sin(a) * 52)}\`
}).join("")

function SuccessArt() {
  return (
    <>
      <Circle r={58} />
      <path className="kc w3 a-burst" d={RAYS} />
      <circle className="t" cx={80} cy={80} r={36} />
      <circle className="f a-ping" cx={80} cy={80} r={28} opacity={0} />
      <circle className="f" cx={80} cy={80} r={28} />
      <Check d="M67 81l9 9 18-19" w="w4" />
      <Sparkle x={126} y={36} r={6} />
      <Dot x={34} y={124} r={2.5} d="d2" />
    </>
  )
}

function PaymentSuccessArt() {
  return (
    <>
      <Blob />
      <g className="a-float">
        <g transform="rotate(-8 74 78)">
          <rect className="p k" x={32} y={50} width={84} height={56} rx={10} />
          <rect className="t" x={33.2} y={62} width={81.6} height={11} />
          <rect className="t k w2" x={44} y={82} width={14} height={11} rx={3} />
          <path className="ks w3" d="M66 88h22" />
        </g>
      </g>
      <circle className="f a-ping" cx={114} cy={104} r={15} opacity={0} />
      <circle className="f" cx={114} cy={104} r={15} />
      <circle className="kp w3" cx={114} cy={104} r={15} />
      <Check d="M107.5 104.5l4.5 4.5 9-9.5" />
      <Sparkle x={124} y={40} r={6} />
      <Dot x={36} y={120} r={2.5} d="d2" />
    </>
  )
}

function EmailSentArt() {
  return (
    <>
      <Circle />
      <path className="ks w3 dash a-flow" d="M24 124c12 2 24-4 32-16" />
      <g className="a-glide">
        <path className="p k" d="M124 40 36 74l30 12z" />
        <path className="t k" d="M124 40 66 86l14 30z" />
      </g>
      <Sparkle x={42} y={44} r={5.5} />
      <Dot x={122} y={110} r={2.5} d="d2" />
      <Dot x={132} y={86} r={1.8} d="d3" />
    </>
  )
}

function WelcomeArt() {
  return (
    <>
      <Squircle />
      <path className="t" d="M50 118h60l14 10H36z" />
      <rect className="t k" x={50} y={32} width={60} height={86} rx={7} />
      <path className="k" d="M42 118h76" />
      <g className="a-swing">
        <path className="p k" d="M50 34l26 7v73l-26 4z" />
        <circle className="f" cx={70} cy={80} r={2.6} />
      </g>
      <Sparkle x={96} y={60} r={6} />
      <Sparkle x={126} y={44} r={4.5} d="d2" />
      <Dot x={34} y={56} r={2.5} d="d1" />
    </>
  )
}

function OnboardingProfileArt() {
  return (
    <>
      <Circle />
      <rect className="p k" x={38} y={36} width={84} height={88} rx={13} />
      <circle className="t" cx={80} cy={66} r={14} />
      <Person cx={80} cy={67} r={14} c="kc" />
      <circle className="ks w3" cx={80} cy={66} r={20} />
      <path className="kc w3 a-draw" d="M80 46a20 20 0 1 1-19 26" pathLength={1} />
      <circle className="f" cx={61} cy={72} r={3} />
      <path className="ks w4" d="M62 98h36" />
      <path className="ks w3" d="M68 110h24" />
      <Sparkle x={130} y={40} r={6} />
      <Dot x={30} y={110} r={2.5} d="d2" />
    </>
  )
}

function OnboardingTeamArt() {
  return (
    <>
      <Blob />
      <path className="ks w2 dash a-flow" d="M44 108c10 14 62 14 72 0" />
      <g className="a-float d2">
        <circle className="t k" cx={44} cy={86} r={14} />
        <Person cx={44} cy={87} r={14} />
      </g>
      <g className="a-float d1">
        <circle className="t k" cx={116} cy={86} r={14} />
        <Person cx={116} cy={87} r={14} />
      </g>
      <g className="a-float">
        <circle className="p k" cx={80} cy={70} r={20} />
        <circle className="t" cx={80} cy={70} r={20} />
        <Person cx={80} cy={71} r={20} c="kc" />
      </g>
      <circle className="f a-ping" cx={128} cy={70} r={7} opacity={0} />
      <circle className="f" cx={128} cy={70} r={7} />
      <path className="kp w2" d="M128 66.5v7M124.5 70h7" />
      <Sparkle x={40} y={44} r={5} d="d3" />
    </>
  )
}

function OnboardingIntegrationsArt() {
  return (
    <>
      <Squircle />
      <path className="kc w2 a-flow" d="M64 80h10M86 80h10M80 56v18M80 86v18" strokeDasharray="3 4" />
      <rect className="p k" x={28} y={62} width={36} height={36} rx={10} />
      <circle className="t2" cx={46} cy={80} r={7} />
      <rect className="t k" x={96} y={62} width={36} height={36} rx={10} />
      <path className="kc w3" d="M107 86l7-12 7 12z" />
      <rect className="p k" x={62} y={22} width={36} height={34} rx={10} />
      <rect className="t2" x={73} y={32} width={14} height={14} rx={4} />
      <rect className="ks w2 dash" x={62} y={104} width={36} height={34} rx={10} />
      <path className="ks w3" d="M80 115v12M74 121h12" />
      <circle className="f a-ping" cx={80} cy={80} r={6} opacity={0} />
      <circle className="f" cx={80} cy={80} r={6} />
    </>
  )
}

function OnboardingImportArt() {
  return (
    <>
      <Circle />
      <g className="a-float d2">
        <rect className="p k" x={26} y={52} width={40} height={50} rx={7} />
        <path className="ks w2" d="M26 66h40M26 80h40M40 52v50" />
        <path className="t" d="M28.5 54.5h35v9.5h-35z" />
      </g>
      <path className="kc w3" d="M84 71l5 6-5 6" />
      <circle className="f a-travel" cx={72} cy={77} r={2.6} />
      <circle className="f a-travel d1" cx={72} cy={77} r={2.6} />
      <circle className="f a-travel d2" cx={72} cy={77} r={2.6} />
      <g className="a-float">
        <path className="p k" d="M94 56v40c0 3.6 8 6.5 18 6.5s18-2.9 18-6.5V56" />
        <path className="k" d="M94 76c0 3.6 8 6.5 18 6.5s18-2.9 18-6.5" />
        <ellipse className="t k" cx={112} cy={56} rx={18} ry={6.5} />
        <circle className="f" cx={121} cy={70} r={2} />
        <circle className="f" cx={121} cy={90} r={2} />
      </g>
      <Sparkle x={124} y={32} r={5.5} />
      <Dot x={36} y={120} r={2.5} d="d3" />
    </>
  )
}

const AI_BIG = sparklePath(80, 80, 26)
const AI_SMALL = sparklePath(80, 32, 6)

function AiThinkingArt() {
  return (
    <>
      <Circle r={60} />
      <circle className="ks w2 dash" cx={80} cy={80} r={36} strokeDasharray="2 6" />
      <circle className="ks w2 dash" cx={80} cy={80} r={50} strokeDasharray="2 6" />
      <g className="a-pulse">
        <path className="t kc" d={AI_BIG} />
      </g>
      <g className="a-orbit">
        <circle className="f" cx={116} cy={80} r={4} />
      </g>
      <g className="a-orbit2">
        <path className="f" d={AI_SMALL} transform="translate(0 -2)" />
        <circle className="t2" cx={80} cy={130} r={4} />
      </g>
      <Sparkle x={128} y={36} r={4.5} d="d2" />
    </>
  )
}

function AiAssistantArt() {
  return (
    <>
      <Blob />
      <rect className="p k" x={32} y={36} width={96} height={88} rx={14} />
      <circle className="f" cx={50} cy={58} r={8} />
      <path className="p" d={sparklePath(50, 58, 4.5)} />
      <rect className="t a-breathe" x={64} y={50} width={50} height={16} rx={8} />
      <rect className="m" x={58} y={74} width={56} height={14} rx={7} fill="var(--color-muted)" />
      <rect className="ks w2" x={42} y={98} width={76} height={14} rx={7} />
      <path className="kc w2 a-blink" d="M52 101.5v7" />
      <circle className="f" cx={111} cy={105} r={3.5} />
      <Sparkle x={130} y={30} r={6} />
      <Dot x={28} y={118} r={2.5} d="d2" />
    </>
  )
}

function AnalyticsArt() {
  return (
    <>
      <Squircle />
      <rect className="p k" x={34} y={38} width={92} height={82} rx={12} />
      <path className="ks w3" d="M46 52h22" />
      <path className="t" d="M46 106V94l17-8 16 6 18-22 17-12v48z" />
      <path className="kc w3 a-draw" d="M46 94l17-8 16 6 18-22 17-12" pathLength={1} />
      <path className="ks w2" d="M46 106h68" />
      <circle className="f a-ping" cx={114} cy={58} r={5} opacity={0} />
      <circle className="f" cx={114} cy={58} r={4.5} />
      <Sparkle x={130} y={34} r={6} d="d1" />
      <Dot x={28} y={110} r={2.5} d="d2" />
    </>
  )
}

function SecurityArt() {
  return (
    <>
      <Circle />
      <circle className="ks w2 a-ping" cx={80} cy={80} r={44} opacity={0} />
      <path className="p k" d="M80 32l34 12c2 .7 3 2 3 4v22c0 25-15 42-37 50-22-8-37-25-37-50V48c0-2 1-3.3 3-4z" />
      <path className="t" d="M80 42l26 9.5v18c0 19-10.5 32-26 39-15.5-7-26-20-26-39v-18z" />
      <Check d="M68 76l8.5 8.5L93 68" c="kc" w="w4" />
      <Sparkle x={126} y={40} r={6} />
      <Sparkle x={34} y={110} r={4} d="d2" />
    </>
  )
}

function RocketLaunchArt() {
  return (
    <>
      <Blob />
      <circle className="t" cx={60} cy={124} r={9} />
      <circle className="t" cx={80} cy={128} r={11} />
      <circle className="t" cx={100} cy={124} r={9} />
      <path className="ks w2 a-breathe" d="M42 70v16M118 62v14" />
      <g className="a-float">
        <path className="t k" d="M62 70l-12 15v11l15-6M98 70l12 15v11l-15-6" />
        <path className="p k" d="M80 28c14 10 21 28 19 54H61c-2-26 5-44 19-54z" />
        <circle className="t k" cx={80} cy={58} r={7} />
        <path className="k" d="M68 88h24" />
        <path className="f a-flicker" d="M71 92h18c0 9-6 16-9 22-3-6-9-13-9-22z" />
      </g>
      <Sparkle x={124} y={36} r={6} />
      <Dot x={36} y={46} r={2.5} d="d2" />
    </>
  )
}

function CelebrationArt() {
  return (
    <>
      <Squircle />
      <path className="p k" d="M40 124 60 72l34 34z" />
      <path className="kc w3" d="M50 98l17 17M55 85l25.5 25.5" />
      <ellipse className="t2 k" cx={77} cy={89} rx={24} ry={7} transform="rotate(45 77 89)" />
      <path className="kc w3 a-drift" d="M96 62c5-6 2-11 7-15s10 0 12-6" />
      <path className="kc w3 a-drift d2" d="M70 54c-4-5-2-10-6-13" />
      <rect className="f a-drift d1" x={108} y={70} width={8} height={8} rx={2} />
      <rect className="t2 a-drift d3" x={84} y={34} width={7} height={7} rx={2} />
      <circle className="f a-drift d2" cx={124} cy={96} r={3.5} />
      <circle className="t2 a-drift" cx={112} cy={112} r={4} />
      <path className="f a-drift d4" d="M66 29.5l5.2 3-4 7-5.2-3z" />
      <path className="kc w2 a-drift d1" d="M128 76l4 4" />
      <circle className="f a-drift d3" cx={100} cy={30} r={2.5} />
      <Sparkle x={124} y={44} r={6} />
      <Sparkle x={42} y={44} r={4.5} d="d2" />
    </>
  )
}

function SearchDocumentsArt() {
  return (
    <>
      <Circle />
      <rect className="t k" x={54} y={32} width={54} height={70} rx={8} transform="rotate(8 81 67)" />
      <rect className="p k" x={40} y={38} width={54} height={70} rx={8} />
      <path className="ks w3" d="M51 54h30M51 66h32M51 78h20" />
      <g className="a-sweep">
        <circle className="p k" cx={98} cy={94} r={17} />
        <circle className="t" cx={98} cy={94} r={17} />
        <path className="kc w3" d="M89 88a10 10 0 0 1 7-5" />
        <rect className="f" x={113} y={104} width={9} height={24} rx={4.5} transform="rotate(-45 117.5 116)" />
      </g>
      <Sparkle x={128} y={44} r={6} />
      <Dot x={32} y={122} r={2.5} d="d2" />
    </>
  )
}

function UploadCloudArt() {
  return (
    <>
      <Blob />
      <path className="p k" d="M52 108A18 18 0 1 1 48.5 72.3A26 26 0 0 1 100 68.9A20 20 0 1 1 106 108Z" />
      <path className="t" d="M44 98h72c-2 4.6-5.6 8-10 10H52c-3.6-1.4-6.4-5.2-8-10z" />
      <g className="a-rise">
        <path className="kc w4" d="M80 100V74m-10 10 10-10 10 10" />
      </g>
      <Sparkle x={128} y={40} r={6} />
      <Sparkle x={32} y={44} r={4} d="d2" />
      <Dot x={120} y={124} r={2.5} d="d3" />
    </>
  )
}

function InviteSentArt() {
  return (
    <>
      <Circle />
      <g className="a-float">
        <path className="t k" d="M38 74l42-28 42 28" />
        <rect className="m k" x={38} y={72} width={84} height={50} rx={8} fill="var(--color-muted)" />
        <g className="a-float d2">
          <rect className="p k" x={50} y={44} width={60} height={50} rx={7} />
          <circle className="t" cx={66} cy={62} r={8} />
          <Person cx={66} cy={63} r={8} c="kc" />
          <path className="ks w3" d="M80 58h18M80 68h12" />
        </g>
        <path className="p k" d="M38 80l42 24 42-24v34a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8z" />
        <path className="t" d="M40 84l40 23 40-23v30a6 6 0 0 1-6 6H46a6 6 0 0 1-6-6z" />
      </g>
      <Sparkle x={126} y={42} r={6} />
      <Dot x={34} y={50} r={2.5} d="d2" />
    </>
  )
}

function SubscriptionArt() {
  return (
    <>
      <Squircle />
      <Shadow y={126} rx={30} />
      <g className="a-float">
        <path className="p k" d="M50 96 45 58l18 14 17-24 17 24 18-14-5 38z" />
        <path className="t" d="M52 88l-3-20 14 11 17-22 17 22 14-11-3 20z" />
        <rect className="t2 k" x={49} y={96} width={62} height={13} rx={5} />
        <circle className="f" cx={45} cy={56} r={4} />
        <circle className="f" cx={80} cy={45} r={4.5} />
        <circle className="f" cx={115} cy={56} r={4} />
      </g>
      <Sparkle x={124} y={34} r={6} />
      <Sparkle x={34} y={92} r={4.5} d="d2" />
      <Dot x={130} y={98} r={2.2} d="d3" />
    </>
  )
}

const FEEDBACK_STAR = starPath(66, 66, 13)

function FeedbackArt() {
  return (
    <>
      <Blob />
      <path className="t k" d="M96 78h18a12 12 0 0 1 12 12v10a12 12 0 0 1-12 12h-1v9l-11-9H96a12 12 0 0 1-12-12V90a12 12 0 0 1 12-12z" />
      <path className="ks w4" d="M96 95h18" />
      <path className="p k" d="M46 38h40a14 14 0 0 1 14 14v26a14 14 0 0 1-14 14H58l-12 10V91.9A14 14 0 0 1 32 78V52a14 14 0 0 1 14-14z" />
      <g className="a-pulse">
        <path className="f kc" d={FEEDBACK_STAR} strokeWidth={3} />
      </g>
      <Sparkle x={124} y={46} r={6} />
      <Sparkle x={136} y={66} r={3.5} d="d2" />
    </>
  )
}

function CleanHomeArt() {
  return (
    <>
      <Circle />
      <path className="p" d="M52 74 80 50l28 24v38a6 6 0 0 1-6 6H58a6 6 0 0 1-6-6z" />
      <path className="t" d="M52 98h56v14a6 6 0 0 1-6 6H58a6 6 0 0 1-6-6z" />
      <path className="k" d="M42 82 80 50l38 32" />
      <path className="k" d="M52 74v38a6 6 0 0 0 6 6h44a6 6 0 0 0 6-6V74" />
      <path className="p k" d="M72 118v-15a8 8 0 0 1 16 0v15" />
      <path className="kc w3" d="M60 88l7-7M62 96l3-3" />
      <Sparkle x={118} y={44} r={9} />
      <Sparkle x={130} y={66} r={4.5} d="d2" />
      <Sparkle x={40} y={56} r={5.5} d="d1" />
      <circle className="ks w2 a-float" cx={36} cy={104} r={5} />
      <circle className="ks w2 a-float d2" cx={128} cy={110} r={3.5} />
    </>
  )
}

function SchedulingArt() {
  return (
    <>
      <Squircle />
      <rect className="p k" x={30} y={38} width={78} height={72} rx={11} />
      <path className="t" d="M30 49a11 11 0 0 1 11-11h56a11 11 0 0 1 11 11v8H30z" />
      <path className="k" d="M30 57h78M52 32v12M86 32v12" />
      {[70, 84, 98].map((y) =>
        [44, 58, 72, 86].map((x) => (x === 86 && y > 70 ? null : <circle key={\`\${x}\${y}\`} className="mf" cx={x} cy={y} r={2.2} />)),
      )}
      <circle className="f" cx={58} cy={84} r={4} />
      <circle className="p k" cx={108} cy={102} r={24} />
      <circle className="t" cx={108} cy={102} r={24} />
      <path className="k" d="M108 102h9" />
      <path className="kc w3 a-hand" d="M108 102V88" style={{ transformOrigin: "108px 102px" }} />
      <circle className="f" cx={108} cy={102} r={3} />
      <Sparkle x={136} y={56} r={5} d="d2" />
    </>
  )
}

function DeliveryArt() {
  return (
    <>
      <Blob />
      <path className="ks w3 dash a-flow" d="M82 112c18 0 26-8 34-20" />
      <path className="ks w3 a-breathe" d="M18 76h12M14 88h14M20 100h10" />
      <g className="a-roll">
        <rect className="p k" x={38} y={74} width={44} height={38} rx={5} />
        <rect className="t" x={53} y={75} width={14} height={36} />
        <path className="k w2" d="M53 74v38M67 74v38" />
        <rect className="p k" x={34} y={62} width={52} height={13} rx={4} />
        <rect className="t2" x={53} y={63.2} width={14} height={10.6} />
        <path className="ks w2" d="M43 102h5" />
      </g>
      <g className="a-float">
        <path className="t k" d="M118 84c-9-9-13-16-13-22a13 13 0 0 1 26 0c0 6-4 13-13 22z" />
        <circle className="f" cx={118} cy={62} r={4.5} />
      </g>
      <ellipse className="sh" cx={118} cy={92} rx={8} ry={2.5} />
      <Sparkle x={130} y={30} r={5} d="d2" />
    </>
  )
}

function SettingsArt() {
  const rows = [
    { y: 62, k: 96, dx: -14 },
    { y: 82, k: 64, dx: 16 },
    { y: 102, k: 84, dx: -10 },
  ]
  return (
    <>
      <Circle />
      <rect className="p k" x={34} y={40} width={92} height={82} rx={13} />
      {rows.map(({ y, k, dx }, i) => (
        <g key={y}>
          <path className="ks w3" d={\`M48 \${y}h64\`} />
          <path
            className={cn("kc w3 a-fill", ["", "d2", "d1"][i])}
            d={\`M48 \${y}H\${k}\`}
            style={{ ["--sx" as string]: String(r1((k - 48 + dx) / (k - 48))) }}
          />
          <g className={cn("a-slide", ["", "d2", "d1"][i])} style={{ ["--dx" as string]: \`\${dx}px\` }}>
            <circle className="p kc" cx={k} cy={y} r={6} />
            <circle className="f" cx={k} cy={y} r={2} />
          </g>
        </g>
      ))}
      <Sparkle x={130} y={36} r={6} />
      <Dot x={28} y={112} r={2.5} d="d2" />
    </>
  )
}

/* ---------- component ---------- */

const TONES = {
  primary: "text-primary",
  muted: "text-muted-foreground",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
  info: "text-info",
} as const

export type SpotTone = keyof typeof TONES

export interface SpotProps extends Omit<React.ComponentProps<"svg">, "children"> {
  /** Rendered width and height in px (the art is drawn on a 160 grid). */
  size?: number
  /** Loop the illustration's gentle motion. Always off under prefers-reduced-motion. */
  animate?: boolean
  /** Accent colour token for tint, fills and highlights. */
  tone?: SpotTone
  /** Accessible name. Without it the spot is decorative (aria-hidden). */
  label?: string
}

function SpotFrame({ art, size = 160, animate = true, tone = "primary", label, className, style, ...props }: SpotProps & { art: React.ReactNode }) {
  return (
    <svg
      data-slot="spot"
      viewBox="0 0 160 160"
      width={size}
      height={size}
      fill="none"
      stroke="none"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      data-animate={animate ? "" : undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      className={cn("snv-spot shrink-0 select-none", TONES[tone], className)}
      style={style}
      {...props}
    >
      <style>{CSS}</style>
      {art}
    </svg>
  )
}

type SpotPartProps = Omit<SpotProps, "name">

/** Spot: inbox with nothing in it. */
export const SpotEmptyInbox = (p: SpotPartProps) => <SpotFrame art={<EmptyInboxArt />} {...p} />
/** Spot: search that found nothing. */
export const SpotNoResults = (p: SpotPartProps) => <SpotFrame art={<NoResultsArt />} {...p} />
/** Spot: chart with no data yet. */
export const SpotNoData = (p: SpotPartProps) => <SpotFrame art={<NoDataArt />} {...p} />
/** Spot: empty folder. */
export const SpotEmptyFolder = (p: SpotPartProps) => <SpotFrame art={<EmptyFolderArt />} {...p} />
/** Spot: empty shopping cart. */
export const SpotEmptyCart = (p: SpotPartProps) => <SpotFrame art={<EmptyCartArt />} {...p} />
/** Spot: quiet bell, no notifications. */
export const SpotNoNotifications = (p: SpotPartProps) => <SpotFrame art={<NoNotificationsArt />} {...p} />
/** Spot: no conversations yet. */
export const SpotNoMessages = (p: SpotPartProps) => <SpotFrame art={<NoMessagesArt />} {...p} />
/** Spot: every task checked off. */
export const SpotNoTasks = (p: SpotPartProps) => <SpotFrame art={<NoTasksArt />} {...p} />
/** Spot: empty contact list. */
export const SpotNoContacts = (p: SpotPartProps) => <SpotFrame art={<NoContactsArt />} {...p} />
/** Spot: file drop zone waiting for uploads. */
export const SpotNoFilesUpload = (p: SpotPartProps) => <SpotFrame art={<NoFilesUploadArt />} {...p} />
/** Spot: calendar with no events. */
export const SpotNoCalendarEvents = (p: SpotPartProps) => <SpotFrame art={<NoCalendarEventsArt />} {...p} />
/** Spot: offline, searching for signal. */
export const SpotNoConnection = (p: SpotPartProps) => <SpotFrame art={<NoConnectionArt />} {...p} />
/** Spot: 404, a signpost on a broken path. */
export const SpotError404 = (p: SpotPartProps) => <SpotFrame art={<Error404Art />} {...p} />
/** Spot: 500, an unplugged cable. */
export const SpotError500 = (p: SpotPartProps) => <SpotFrame art={<Error500Art />} {...p} />
/** Spot: access denied, a padlock. */
export const SpotAccessDenied = (p: SpotPartProps) => <SpotFrame art={<AccessDeniedArt />} {...p} />
/** Spot: maintenance, turning gears and a wrench. */
export const SpotMaintenance = (p: SpotPartProps) => <SpotFrame art={<MaintenanceArt />} {...p} />
/** Spot: coming soon, an hourglass. */
export const SpotComingSoon = (p: SpotPartProps) => <SpotFrame art={<ComingSoonArt />} {...p} />
/** Spot: success, a check with a burst. */
export const SpotSuccess = (p: SpotPartProps) => <SpotFrame art={<SuccessArt />} {...p} />
/** Spot: payment succeeded. */
export const SpotPaymentSuccess = (p: SpotPartProps) => <SpotFrame art={<PaymentSuccessArt />} {...p} />
/** Spot: email sent, a paper plane. */
export const SpotEmailSent = (p: SpotPartProps) => <SpotFrame art={<EmailSentArt />} {...p} />
/** Spot: welcome, an open door spilling light. */
export const SpotWelcome = (p: SpotPartProps) => <SpotFrame art={<WelcomeArt />} {...p} />
/** Spot: set up your profile. */
export const SpotOnboardingProfile = (p: SpotPartProps) => <SpotFrame art={<OnboardingProfileArt />} {...p} />
/** Spot: invite your team. */
export const SpotOnboardingTeam = (p: SpotPartProps) => <SpotFrame art={<OnboardingTeamArt />} {...p} />
/** Spot: connect integrations. */
export const SpotOnboardingIntegrations = (p: SpotPartProps) => <SpotFrame art={<OnboardingIntegrationsArt />} {...p} />
/** Spot: import data, a sheet flowing into a database. */
export const SpotOnboardingImport = (p: SpotPartProps) => <SpotFrame art={<OnboardingImportArt />} {...p} />
/** Spot: AI thinking, sparkles in orbit. */
export const SpotAiThinking = (p: SpotPartProps) => <SpotFrame art={<AiThinkingArt />} {...p} />
/** Spot: AI assistant chat window. */
export const SpotAiAssistant = (p: SpotPartProps) => <SpotFrame art={<AiAssistantArt />} {...p} />
/** Spot: analytics, a rising chart. */
export const SpotAnalytics = (p: SpotPartProps) => <SpotFrame art={<AnalyticsArt />} {...p} />
/** Spot: security, a checked shield. */
export const SpotSecurity = (p: SpotPartProps) => <SpotFrame art={<SecurityArt />} {...p} />
/** Spot: rocket launch. */
export const SpotRocketLaunch = (p: SpotPartProps) => <SpotFrame art={<RocketLaunchArt />} {...p} />
/** Spot: celebration, a party popper and confetti. */
export const SpotCelebration = (p: SpotPartProps) => <SpotFrame art={<CelebrationArt />} {...p} />
/** Spot: searching documents. */
export const SpotSearchDocuments = (p: SpotPartProps) => <SpotFrame art={<SearchDocumentsArt />} {...p} />
/** Spot: upload to the cloud. */
export const SpotUploadCloud = (p: SpotPartProps) => <SpotFrame art={<UploadCloudArt />} {...p} />
/** Spot: invite sent, an envelope with a profile card. */
export const SpotInviteSent = (p: SpotPartProps) => <SpotFrame art={<InviteSentArt />} {...p} />
/** Spot: subscription or premium plan, a crown. */
export const SpotSubscription = (p: SpotPartProps) => <SpotFrame art={<SubscriptionArt />} {...p} />
/** Spot: feedback, speech bubbles with a star. */
export const SpotFeedback = (p: SpotPartProps) => <SpotFrame art={<FeedbackArt />} {...p} />
/** Spot: a sparkling clean house. */
export const SpotCleanHome = (p: SpotPartProps) => <SpotFrame art={<CleanHomeArt />} {...p} />
/** Spot: scheduling, a calendar with a clock. */
export const SpotScheduling = (p: SpotPartProps) => <SpotFrame art={<SchedulingArt />} {...p} />
/** Spot: delivery, a parcel on its way to a pin. */
export const SpotDelivery = (p: SpotPartProps) => <SpotFrame art={<DeliveryArt />} {...p} />
/** Spot: settings, sliders. */
export const SpotSettings = (p: SpotPartProps) => <SpotFrame art={<SettingsArt />} {...p} />

/** Every spot by name. */
export const spots = {
  "empty-inbox": SpotEmptyInbox,
  "no-results": SpotNoResults,
  "no-data": SpotNoData,
  "empty-folder": SpotEmptyFolder,
  "empty-cart": SpotEmptyCart,
  "no-notifications": SpotNoNotifications,
  "no-messages": SpotNoMessages,
  "no-tasks": SpotNoTasks,
  "no-contacts": SpotNoContacts,
  "no-files-upload": SpotNoFilesUpload,
  "no-calendar-events": SpotNoCalendarEvents,
  "no-connection": SpotNoConnection,
  "error-404": SpotError404,
  "error-500": SpotError500,
  "access-denied": SpotAccessDenied,
  maintenance: SpotMaintenance,
  "coming-soon": SpotComingSoon,
  success: SpotSuccess,
  "payment-success": SpotPaymentSuccess,
  "email-sent": SpotEmailSent,
  welcome: SpotWelcome,
  "onboarding-profile": SpotOnboardingProfile,
  "onboarding-team": SpotOnboardingTeam,
  "onboarding-integrations": SpotOnboardingIntegrations,
  "onboarding-import": SpotOnboardingImport,
  "ai-thinking": SpotAiThinking,
  "ai-assistant": SpotAiAssistant,
  analytics: SpotAnalytics,
  security: SpotSecurity,
  "rocket-launch": SpotRocketLaunch,
  celebration: SpotCelebration,
  "search-documents": SpotSearchDocuments,
  "upload-cloud": SpotUploadCloud,
  "invite-sent": SpotInviteSent,
  subscription: SpotSubscription,
  feedback: SpotFeedback,
  "clean-home": SpotCleanHome,
  scheduling: SpotScheduling,
  delivery: SpotDelivery,
  settings: SpotSettings,
} satisfies Record<string, (p: SpotPartProps) => React.ReactElement>

export type SpotName = keyof typeof spots

export interface SpotComponentProps extends SpotProps {
  /** Which illustration to draw. */
  name: SpotName
}

/** Animated spot illustration for empty states, onboarding, success and error pages. Pick \`tone\` by context (destructive for errors, success for confirmations); pass \`label\` only when it carries meaning. */
export function Spot({ name, ...props }: SpotComponentProps) {
  const Art = spots[name]
  return <Art {...props} />
}
`;export{e as default};