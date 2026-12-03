var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cn } from "@/lib/utils"

export type StickyNoteColor = "yellow" | "pink" | "blue" | "green" | "orange" | "violet"

export interface StickyNoteProps extends Omit<React.ComponentProps<"div">, "title" | "color"> {
  /** Paper colour, mixed from theme tokens. Default "yellow". */
  color?: StickyNoteColor
  /** Tilt in degrees; straightens a little on hover. Default -2. */
  rotate?: number
  /** Tape strip: across the top, on a corner, or none. Default "top". */
  tape?: "top" | "corner" | false
  /** Show a curled bottom-right corner. Default true. */
  curl?: boolean
  /** Optional heading in the note, written larger. */
  title?: React.ReactNode
}

// Each colour: the token it is mixed from. Paper stays light in dark mode (like a real note on a dark desk).
const TONE: Record<StickyNoteColor, string> = {
  yellow: "var(--warning)",
  pink: "var(--primary)",
  blue: "var(--info)",
  green: "var(--success)",
  orange: "var(--chart-4)",
  violet: "var(--chart-5)",
}

/**
 * A handwritten sticky note: tinted paper with a CSS fibre texture, a tilt, a strip of tape and a curled corner.
 * Text uses \`--font-hand\` (Caveat) with a handwriting fallback stack. Use for asides, tips and moodboards, a few at a
 * time; for real content use Card or Callout.
 */
export function StickyNote({ color = "yellow", rotate = -2, tape = "top", curl = true, title, className, style, children, ...props }: StickyNoteProps) {
  const tone = TONE[color]
  const paper = \`color-mix(in oklch, \${tone} 32%, white)\`
  const ink = \`color-mix(in oklch, \${tone} 30%, black)\`
  const texture = [
    // Soft light from the top-left and a darker foot, like paper lifting off the wall.
    "linear-gradient(160deg, color-mix(in oklch, white 45%, transparent) 0%, transparent 38%)",
    \`linear-gradient(to bottom, transparent 70%, color-mix(in oklch, \${tone} 14%, transparent))\`,
    // Fibres: two fine offset lattices at prime pitches so they never read as a grid.
    "radial-gradient(circle at 30% 40%, color-mix(in oklch, black 4%, transparent) 0.5px, transparent 1px) 0 0 / 3px 3px",
    "radial-gradient(circle at 60% 70%, color-mix(in oklch, white 18%, transparent) 0.6px, transparent 1.2px) 1px 2px / 5px 5px",
  ].join(", ")

  return (
    <div
      role="note"
      data-slot="sticky-note"
      className={cn(
        "group/note relative w-56 min-h-44 rounded-[2px] p-5 pt-6 shadow-md transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
        "hover:shadow-lg",
        className,
      )}
      style={{
        backgroundColor: paper,
        background: \`\${texture}, \${paper}\`,
        color: ink,
        transform: \`rotate(\${rotate}deg)\`,
        fontFamily: "var(--font-hand, 'Caveat', 'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive)",
        ...style,
      }}
      {...props}
    >
      {tape ? (
        <span
          aria-hidden
          className={cn(
            "absolute h-6 w-20 backdrop-blur-[1px]",
            tape === "top" ? "-top-3 left-1/2 -translate-x-1/2 -rotate-2" : "-top-2 -right-5 rotate-[38deg]",
          )}
          style={{
            background:
              "linear-gradient(90deg, color-mix(in oklch, white 70%, transparent), color-mix(in oklch, white 50%, transparent) 50%, color-mix(in oklch, white 70%, transparent))",
            boxShadow: "0 1px 2px color-mix(in oklch, black 12%, transparent)",
            clipPath: "polygon(2% 10%, 6% 0, 94% 4%, 100% 14%, 97% 88%, 100% 100%, 4% 96%, 0 84%)",
          }}
        />
      ) : null}
      {title ? <div className="mb-1 text-[1.6rem] leading-none font-bold">{title}</div> : null}
      <div className="text-xl leading-[1.15]">{children}</div>
      {curl ? (
        <span
          aria-hidden
          className="absolute right-0 bottom-0 size-7"
          style={{
            background: \`linear-gradient(315deg, var(--background) 48%, color-mix(in oklch, black 14%, transparent) 50%, color-mix(in oklch, \${tone} 16%, white) 53%, \${paper} 95%)\`,
            filter: "drop-shadow(-1px -1px 1.5px color-mix(in oklch, black 10%, transparent))",
            borderTopLeftRadius: "60% 20%",
          }}
        />
      ) : null}
    </div>
  )
}
`;export{e as default};