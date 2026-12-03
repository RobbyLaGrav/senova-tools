var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

export type TurnKind = "straight" | "left" | "right" | "slight-left" | "slight-right" | "u-turn" | "roundabout" | "arrive"

export interface TurnCardProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The next manoeuvre. */
  turn: TurnKind
  /** Distance to it, as you want it read: "400 ft", "1.2 mi", "Now". */
  distance: string
  /** The road or place, e.g. "Maple Ave". */
  road: React.ReactNode
  /** Optional manoeuvre after this one, shown small: "then right on Elm St". */
  then?: { turn: TurnKind; label: React.ReactNode }
  /** Lane hints, left to right: true for lanes that work for this turn. */
  lanes?: boolean[]
  /** Exit number for roundabouts. */
  exit?: number
  /** Arrival strip under the card. */
  arrival?: { time: string; minutes: number; distance?: string }
  /** "panel" (default): a solid card for the side of a map. "banner": a full-width strip across the top. */
  variant?: "panel" | "banner"
}

const PATH: Record<TurnKind, string> = {
  straight: "M24 42V8m-11 11L24 8l11 11",
  left: "M30 42V24a6 6 0 0 0-6-6H10m8-9-9 9 9 9",
  right: "M18 42V24a6 6 0 0 1 6-6h14m-8-9 9 9-9 9",
  "slight-left": "M28 42V28L14 14m0 11V14h11",
  "slight-right": "M20 42V28l14-14m0 11V14H23",
  "u-turn": "M32 42V18a8 8 0 0 0-16 0v18m-8-8 8 8 8-8",
  roundabout: "M24 42V32m0-20a10 10 0 1 0 7 17M31 8l-1 10 10-1",
  arrive: "M24 42V22m0 0a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z",
}

/** The arrow for a manoeuvre, drawn on a 48 grid with round caps. */
export function TurnGlyph({ turn, className }: { turn: TurnKind; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={cn("fill-none stroke-current", className)} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round">
      <path d={PATH[turn]} />
      {turn === "arrive" ? <circle cx="24" cy="14" r="3" fill="currentColor" stroke="none" /> : null}
    </svg>
  )
}

const SPOKEN: Record<TurnKind, string> = {
  straight: "Continue straight",
  left: "Turn left",
  right: "Turn right",
  "slight-left": "Bear left",
  "slight-right": "Bear right",
  "u-turn": "Make a U-turn",
  roundabout: "At the roundabout",
  arrive: "Arrive",
}

/**
 * The next-turn card for a drive-mode screen: one big arrow, the distance in large figures, the road, optional lane
 * hints and a "then" step, with an arrival strip. Reads as one sentence to screen readers. Sizes from its container.
 */
export function TurnCard({ turn, distance, road, then, lanes, exit, arrival, variant = "panel", className, ...props }: TurnCardProps) {
  const spoken = \`\${SPOKEN[turn]}\${turn === "roundabout" && exit ? \`, take exit \${exit}\` : ""}\${distance ? \` in \${distance}\` : ""}\`
  return (
    <div {...props} role="group" aria-label="Next turn" className={cn("flex flex-col overflow-hidden rounded-[1.8cqw] bg-card text-card-foreground shadow-lg ring-1 ring-border", className)}>
      <div className={cn("flex items-center gap-[2cqw] bg-primary px-[2.4cqw] py-[2cqw] text-primary-foreground", variant === "banner" && "py-[1.4cqw]")}>
        <span className="relative shrink-0">
          <TurnGlyph turn={turn} className="size-[max(36px,8cqw)]" />
          {turn === "roundabout" && exit ? <span aria-hidden className="absolute -right-[0.4cqw] -top-[0.4cqw] grid size-[max(16px,2.8cqw)] place-items-center rounded-full bg-primary-foreground text-[max(10px,1.7cqw)] font-bold text-primary">{exit}</span> : null}
        </span>
        <div className="min-w-0">
          <div className="text-[max(22px,5cqw)] font-semibold leading-none tracking-[-0.02em] tabular-nums"><span className="sr-only">{spoken}. </span><span aria-hidden>{distance}</span></div>
          <div className="mt-[0.6cqw] truncate text-[max(13px,2.6cqw)] font-medium opacity-90">{road}</div>
        </div>
        {lanes?.length ? (
          <div aria-label={\`Use \${lanes.map((l, i) => (l ? i + 1 : null)).filter(Boolean).join(" or ")} of \${lanes.length} lanes\`} role="img" className="ml-auto flex shrink-0 gap-[0.6cqw]">
            {lanes.map((ok, i) => (
              <span key={i} className={cn("grid place-items-center rounded-[0.5cqw] border-b-[3px] px-[0.2cqw] pb-[0.3cqw]", ok ? "border-primary-foreground" : "border-primary-foreground/30 opacity-35")}>
                <TurnGlyph turn={ok && turn !== "arrive" && turn !== "roundabout" ? turn : "straight"} className="size-[max(16px,3cqw)]" />
              </span>
            ))}
          </div>
        ) : null}
      </div>
      {then ? (
        <div className="flex items-center gap-[1.2cqw] border-b px-[2.4cqw] py-[1cqw] text-[max(12px,2cqw)] text-muted-foreground">
          <TurnGlyph turn={then.turn} className="size-[max(14px,2.4cqw)]" />
          <span className="truncate">{then.label}</span>
        </div>
      ) : null}
      {arrival ? (
        <div className="flex items-baseline gap-[2cqw] px-[2.4cqw] py-[1.2cqw] text-[max(12px,2.1cqw)]">
          <span><b className="text-[max(15px,2.8cqw)] font-semibold tabular-nums">{arrival.time}</b> <span className="text-muted-foreground">arrival</span></span>
          <span className="tabular-nums text-muted-foreground">{arrival.minutes} min</span>
          {arrival.distance ? <span className="tabular-nums text-muted-foreground">{arrival.distance}</span> : null}
        </div>
      ) : null}
    </div>
  )
}
`;export{e as default};