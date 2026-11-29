// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Storybook direction: hand-drawn illustration pieces (hero landscape, the paper-bird guide, map glyphs, icons).
// Everything is original inline SVG. Decorative art is aria-hidden; meaning always lives in nearby text.
import * as React from "react"
import { motion, useTransform, type MotionValue } from "motion/react"

export const INK = "#1E2A3A"

/* ───────────── The guide: a folded-paper bird named Scout ───────────── */

export function Bird({ size = 48, className = "", flap = false }: { size?: number; className?: string; flap?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 42" width={size} height={size * (42 / 48)} className={className}>
      <g stroke={INK} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">
        <polygon points="3,25 22,21 28,33" fill="#2A7563" />
        <polygon points="9,27 30,17 38,30 21,35" fill="#7FD1B9" />
        <g className={flap ? "sb-wing" : undefined} style={{ transformOrigin: "24px 23px" }}>
          <polygon points="17,24 29,3 32,23" fill="#B7EADB" />
          <line x1="29" y1="3" x2="25.5" y2="23.5" strokeWidth="0.9" opacity="0.55" />
        </g>
        <polygon points="33,15 41.5,12.5 38.5,23" fill="#7FD1B9" />
        <polygon points="41.5,12.5 47,15.5 40.6,16.6" fill="#FFC857" />
        <line x1="23" y1="34.5" x2="22" y2="40" />
        <line x1="28" y1="33" x2="28.5" y2="40" />
      </g>
      <circle cx="38.6" cy="15.6" r="1.25" fill={INK} />
    </svg>
  )
}

/* ───────────── Travellers ───────────── */

export function Wagon({ size = 26, color = "#F26B4F" }: { size?: number; color?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 26" width={size} height={size * (26 / 32)}>
      <g stroke={INK} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M6 15 C4 4, 10 2, 13 4 C15 2, 19 2, 21 4 C24 2, 29 4, 27 15 Z" fill="#FFF6E8" />
        <path d="M13 4.5 L12 15 M21 4.5 L22 15" fill="none" strokeWidth="1.1" />
        <path d="M4 15 H29 L27.5 19 H5.5 Z" fill={color} />
        <path d="M29 16.5 L31 13.5" />
        <circle cx="9.5" cy="21" r="3.6" fill="#FFC857" />
        <circle cx="23.5" cy="21" r="3.6" fill="#FFC857" />
      </g>
      <circle cx="9.5" cy="21" r="1" fill={INK} />
      <circle cx="23.5" cy="21" r="1" fill={INK} />
    </svg>
  )
}

/* ───────────── Stop glyphs (used in list view, map key and badges) ───────────── */

export function StopGlyph({ stage, size = 28 }: { stage: "Talking" | "Proposal" | "Negotiating" | "Won"; size?: number }) {
  const common = { stroke: INK, strokeWidth: 1.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const }
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" width={size} height={size}>
      {stage === "Talking" && (
        <g {...common}>
          <path d="M4 25 L14 7 L24 25 Z" fill="#F26B4F" />
          <path d="M14 7 L14 25 M11 25 L14 17 L17 25" fill="#FFF6E8" />
          <path d="M24 25 C26 22, 25 20, 27 18 C28 21, 30 22, 28 25 Z" fill="#FFC857" />
          <line x1="2" y1="25.5" x2="30" y2="25.5" />
        </g>
      )}
      {stage === "Proposal" && (
        <g {...common}>
          <path d="M2 22 C2 22, 30 22, 30 22" fill="none" />
          <path d="M3 22 C8 12, 24 12, 29 22" fill="none" strokeWidth="2" />
          <path d="M3 17 C8 9, 24 9, 29 17" fill="none" />
          <path d="M9 13 V21 M16 11 V21 M23 13 V21" />
          <path d="M3 27 C8 25, 12 29, 16 27 C20 25, 24 29, 29 27" fill="none" stroke="#2A7563" />
        </g>
      )}
      {stage === "Negotiating" && (
        <g {...common}>
          <path d="M2 27 L12 9 L18 18 L22 13 L30 27 Z" fill="#7FB3A5" />
          <path d="M9.5 13.5 L12 9 L14.6 13 L12.4 14.5 Z" fill="#FFF6E8" />
          <path d="M20.3 15.6 L22 13 L23.7 15.8 Z" fill="#FFF6E8" />
        </g>
      )}
      {stage === "Won" && (
        <g {...common}>
          <path d="M12 27 L13.5 10 H18.5 L20 27 Z" fill="#FFF6E8" />
          <path d="M12.7 19 H19.3 M12.3 23.5 H19.7" stroke="#F26B4F" strokeWidth="2.4" />
          <rect x="12.5" y="6" width="7" height="4" rx="1" fill="#FFC857" />
          <path d="M11.5 6 L16 2.5 L20.5 6 Z" fill="#F26B4F" />
          <path d="M21.5 7.5 L29 5 M21.5 8.5 L29 11" stroke="#E0A92E" />
          <path d="M3 28 C9 26, 23 26, 29 28" fill="none" />
        </g>
      )}
    </svg>
  )
}

/* ───────────── Interface icons (rail, inputs) ───────────── */

type IconName = "today" | "map" | "people" | "log" | "settings" | "compass" | "clip" | "flag" | "coins" | "hourglass"
export function Icon({ name, size = 22, className = "" }: { name: IconName; size?: number; className?: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} className={className}>
      {name === "today" && <g {...p}><circle cx="12" cy="13" r="4" /><path d="M12 4.5v2M5.5 13h-2M20.5 13h-2M7.2 8.2 5.8 6.8M16.8 8.2l1.4-1.4M3 20h18" /></g>}
      {name === "map" && <g {...p}><path d="M3 6.5 8.5 4l7 2.5L21 4v13.5L15.5 20l-7-2.5L3 20Z" /><path d="M8.5 4v13.5M15.5 6.5V20" /></g>}
      {name === "people" && <g {...p}><circle cx="9" cy="9" r="3.2" /><path d="M3.5 19c.8-3.2 3-4.8 5.5-4.8s4.7 1.6 5.5 4.8" /><circle cx="17" cy="8" r="2.4" /><path d="M16.5 13.4c2 .2 3.5 1.6 4 4.1" /></g>}
      {name === "log" && <g {...p}><path d="M5 4.5h11.5A2.5 2.5 0 0 1 19 7v12.5H7.5A2.5 2.5 0 0 1 5 17Z" /><path d="M5 17a2.5 2.5 0 0 1 2.5-2.5H19M9 8.5h6M9 11.5h4" /></g>}
      {name === "settings" && <g {...p}><circle cx="12" cy="12" r="3" /><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" /></g>}
      {name === "compass" && <g {...p}><circle cx="12" cy="12" r="8.5" /><path d="m15.5 8.5-2 5-5 2 2-5Z" /></g>}
      {name === "clip" && <g {...p}><path d="M16.5 8.5 9.8 15.2a2 2 0 0 1-2.8-2.8l7.2-7.2a3.4 3.4 0 0 1 4.8 4.8l-7.4 7.4a4.8 4.8 0 0 1-6.8-6.8L11 4.4" /></g>}
      {name === "flag" && <g {...p}><path d="M6 21V4M6 4.5c4-2 7 2 12 0v8.5c-5 2-8-2-12 0" /></g>}
      {name === "coins" && <g {...p}><ellipse cx="10" cy="7" rx="5.5" ry="2.5" /><path d="M4.5 7v4c0 1.4 2.5 2.5 5.5 2.5S15.5 12.4 15.5 11V7" /><path d="M8.5 15.8v1.7c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-4c0-1.2-1.8-2.2-4.2-2.4" /></g>}
      {name === "hourglass" && <g {...p}><path d="M7 3.5h10M7 20.5h10M8 3.5c0 5 8 5 8 8.5s-8 3.5-8 8.5M16 3.5c0 5-8 5-8 8.5s8 3.5 8 8.5" /></g>}
    </svg>
  )
}

/* ───────────── Northwind mark: a compass star in a ring ───────────── */

export function Mark({ size = 30 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" width={size} height={size}>
      <circle cx="16" cy="16" r="14.5" fill="#FFC857" stroke={INK} strokeWidth="1.5" />
      <path d="M16 4.5 18.6 13.4 27.5 16 18.6 18.6 16 27.5 13.4 18.6 4.5 16 13.4 13.4Z" fill="#F26B4F" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="2" fill="#FFF6E8" stroke={INK} strokeWidth="1.2" />
    </svg>
  )
}

/* ───────────── Hero landscape (layered, parallax) ───────────── */

function House({ x, y, s = 1, roof = "#F26B4F", lit = true }: { x: number; y: number; s?: number; roof?: string; lit?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={1.6 / s > 2.2 ? 2.2 : 1.6} strokeLinejoin="round">
      <rect x="-14" y="-18" width="28" height="18" fill="#F7E7D2" />
      <path d="M-18 -17 L0 -33 L18 -17 Z" fill={roof} />
      <rect x="-4" y="-10" width="8" height="10" fill="#9C6B4A" />
      {lit && <rect x="6" y="-14" width="5" height="5" fill="#FFC857" />}
      {lit && <rect x="-11" y="-14" width="5" height="5" fill="#FFC857" />}
      {lit && <circle cx="8.5" cy="-11.5" r="9" fill="#FFC857" opacity="0.18" stroke="none" />}
    </g>
  )
}

function Tree({ x, y, s = 1, c = "#2F6A5C" }: { x: number; y: number; s?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
      <line x1="0" y1="0" x2="0" y2="-8" />
      <path d="M0 -34 C8 -24, 11 -14, 9 -9 C5 -6, -5 -6, -9 -9 C-11 -14, -8 -24, 0 -34 Z" fill={c} />
    </g>
  )
}

const STARS: [number, number, number][] = [
  [80, 60, 1.4], [190, 140, 1], [260, 40, 1.6], [340, 110, 1], [470, 70, 1.3], [560, 30, 1], [640, 150, 1.2], [720, 60, 1.6],
  [800, 120, 1], [880, 40, 1.3], [960, 100, 1], [1050, 160, 1.4], [1130, 50, 1], [1240, 120, 1.2], [1310, 40, 1.5], [1390, 170, 1],
  [130, 220, 1], [420, 200, 1.1], [700, 230, 1], [990, 230, 1.2], [1200, 230, 1], [30, 150, 1],
]

export function HeroSky({ mx, my }: { mx: MotionValue<number>; my: MotionValue<number> }) {
  const x = useTransform(mx, (v) => v * -4)
  const y = useTransform(my, (v) => v * -2)
  return (
    <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMin slice">
      <motion.g style={{ x, y }}>
        {STARS.map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="#FFF3DC" className={i % 3 === 0 ? "sb-twinkle" : undefined} style={{ animationDelay: `${(i % 5) * 0.7}s` }} opacity={0.75} />
        ))}
        <g transform="translate(1180 70)">
          <circle r="26" fill="#FFE7B0" opacity="0.12" />
          <path d="M8 -20 A21 21 0 1 0 8 20 A16 16 0 1 1 8 -20 Z" fill="#FFE7B0" stroke={INK} strokeWidth="1" />
        </g>
      </motion.g>
    </svg>
  )
}

export function HeroLandscape({ mx, my }: { mx: MotionValue<number>; my: MotionValue<number> }) {
  const layer = (d: number) => ({ x: useTransform(mx, (v) => v * -d), y: useTransform(my, (v) => v * -d * 0.35) })
  /* hooks run in a fixed order: one call per layer */
  const far = layer(5)
  const sea = layer(8)
  const mid = layer(12)
  const world = layer(18)
  const road = "M330 700 C380 640, 560 650, 610 600 C660 552, 470 545, 560 505 C650 468, 830 492, 960 470 C1060 453, 1120 438, 1180 420"
  return (
    <svg aria-hidden="true" className="h-full w-full" viewBox="0 0 1440 640" preserveAspectRatio="xMaxYMax slice">
      <defs>
        <linearGradient id="sb-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3C6F72" />
          <stop offset="1" stopColor="#2B5458" />
        </linearGradient>
        <radialGradient id="sb-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFC857" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFC857" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sb-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFE3A0" stopOpacity="0" />
          <stop offset="1" stopColor="#FFE3A0" stopOpacity="0.5" />
        </linearGradient>
      </defs>

      {/* far hills */}
      <motion.g style={far}>
        <path d="M-80 430 C120 400, 300 418, 480 396 C660 374, 820 330, 1000 340 C1160 350, 1300 318, 1520 326 L1520 700 L-80 700 Z" fill="#2C4450" />
        {[[860, 352], [905, 346], [1010, 344], [1080, 348]].map(([x, y]) => <rect key={x} x={x} y={y} width="3" height="3" fill="#FFC857" opacity="0.8" />)}
      </motion.g>

      {/* sea and horizon */}
      <motion.g style={sea}>
        <path d="M940 452 C1060 446, 1260 444, 1520 446 L1520 700 L940 700 Z" fill="url(#sb-sea)" />
        <g stroke="#9FD4CB" strokeWidth="1.6" strokeLinecap="round" opacity="0.55">
          <path d="M1010 480 h26 M1100 470 h18 M1180 500 h30 M1290 476 h22 M1380 492 h26 M1060 520 h20" />
        </g>
        <path className="sb-boat" d="M1330 462 h28 l-5 7 h-18 Z M1343 462 v-16 l10 13 Z" fill="#F6EBDD" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      </motion.g>

      {/* mid hills */}
      <motion.g style={mid}>
        <path d="M-80 488 C100 450, 270 470, 430 452 C590 434, 740 456, 880 480 C960 494, 1000 520, 1040 560 L1040 700 L-80 700 Z" fill="#3B6560" />
        <Tree x={150} y={474} s={0.8} c="#2C5A50" />
        <Tree x={176} y={470} s={0.65} c="#2C5A50" />
        <Tree x={760} y={468} s={0.7} c="#2C5A50" />
        <Tree x={800} y={474} s={0.55} c="#2C5A50" />
      </motion.g>

      {/* the world: cliff, lighthouse, near land, road, customers */}
      <motion.g style={world}>
        <path d="M1110 700 L1110 444 C1150 418, 1230 404, 1290 408 C1350 412, 1400 424, 1520 432 L1520 700 Z" fill="#33554F" stroke={INK} strokeWidth="1.5" />
        <path d="M1110 470 C1130 480, 1124 520, 1140 560" fill="none" stroke={INK} strokeWidth="1" opacity="0.4" />

        {/* lighthouse */}
        <g>
          <circle cx="1262" cy="262" r="70" fill="url(#sb-glow)" opacity="0.35" className="sb-lamp" />
          <g className="sb-beam" style={{ transformOrigin: "1262px 262px", transformBox: "view-box" }}>
            <path d="M1262 262 L760 196 L760 300 Z" fill="url(#sb-beam)" />
          </g>
          <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
            <path d="M1240 410 L1248 284 H1276 L1284 410 Z" fill="#FFF6E8" />
            <path d="M1245.6 322 H1278.4 L1279.8 346 H1244.2 Z M1243.2 362 H1280.8 L1282.2 386 H1241.8 Z" fill="#F26B4F" />
            <rect x="1244" y="276" width="36" height="9" rx="2" fill="#1E2A3A" />
            <rect x="1250" y="252" width="24" height="24" rx="3" fill="#FFC857" />
            <path d="M1256 252 V276 M1268 252 V276" strokeWidth="1.2" />
            <path d="M1244 252 L1262 232 L1280 252 Z" fill="#F26B4F" />
            <rect x="1254" y="390" width="16" height="20" rx="8" fill="#9C6B4A" />
          </g>
        </g>

        {/* near land */}
        <path d="M-80 560 C140 520, 380 540, 600 524 C800 510, 960 532, 1110 560 C1220 580, 1340 574, 1520 566 L1520 700 L-80 700 Z" fill="#E8D3B8" stroke={INK} strokeWidth="1.5" />
        <path d="M-80 604 C300 588, 820 610, 1520 598 L1520 700 L-80 700 Z" fill="#F6EBDD" />

        {/* road */}
        <path d={road} fill="none" stroke={INK} strokeWidth="27" strokeLinecap="round" />
        <path d={road} fill="none" stroke="#F8E6CB" strokeWidth="23" strokeLinecap="round" />
        <path d={road} fill="none" stroke="#F2B544" strokeWidth="2" strokeDasharray="9 11" strokeLinecap="round" />

        {/* customers along the way */}
        <House x={680} y={590} s={1.25} roof="#F26B4F" />
        <House x={470} y={540} s={0.95} roof="#FFC857" />
        <House x={720} y={500} s={0.75} roof="#7FD1B9" />
        <House x={905} y={478} s={0.62} roof="#F26B4F" />
        <House x={1040} y={460} s={0.5} roof="#FFC857" />
        <House x={300} y={566} s={0.85} roof="#7FD1B9" lit={false} />
        <Tree x={560} y={600} s={1.1} c="#3E7A69" />
        <Tree x={410} y={548} s={0.9} c="#3E7A69" />
        <Tree x={840} y={508} s={0.8} c="#3E7A69" />
        <Tree x={240} y={570} s={1} c="#3E7A69" />

        {/* a traveller on the road */}
        <g transform="translate(578 486) rotate(-14)">
          <g transform="translate(-16 -24)"><WagonShape /></g>
        </g>
      </motion.g>

    </svg>
  )
}

function WagonShape() {
  return (
    <g stroke={INK} strokeWidth="1.4" strokeLinejoin="round">
      <path d="M4 16 C4 6, 26 6, 26 16 Z" fill="#FFF6E8" />
      <rect x="2.5" y="15" width="25" height="5" rx="1.5" fill="#F26B4F" />
      <circle cx="8" cy="21.5" r="3" fill="#FFC857" />
      <circle cx="22" cy="21.5" r="3" fill="#FFC857" />
    </g>
  )
}
export { WagonShape }
