// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// Ported from the Senova Systems site (src/site/senova-logo.tsx).
import { cn } from "@/lib/utils"
import { withBase } from "@site/router"

// The Senova Systems logo: the gear with the SENOVA SYSTEMS wordmark (public/brand/senova-logo.png, background cut
// out, 369 x 120, 3x the 40px header height). It carries the company name, so it's the link's label (alt) and no
// separate name text sits beside it. Width follows the height class; the box keeps the ratio so nothing shifts.
export const SENOVA_LOGO = { src: "/brand/senova-logo.png", width: 369, height: 120 } as const

export function SenovaLogo({ className }: { className?: string }) {
  return (
    <img
      src={withBase(SENOVA_LOGO.src)}
      width={SENOVA_LOGO.width}
      height={SENOVA_LOGO.height}
      alt="Senova Systems"
      decoding="async"
      className={cn("h-10 w-auto shrink-0 select-none object-contain", className)}
      draggable={false}
    />
  )
}
