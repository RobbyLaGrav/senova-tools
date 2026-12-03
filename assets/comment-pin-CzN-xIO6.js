var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { MapPin } from "@/components/ui/icons"
import { AvatarGroup } from "@/components/ui/avatar"
import { CommentPins, type CommentPinData } from "@/components/ui/comment-pin"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Comment Pin",
  description: "Numbered comment pins dropped on a photo or area, with a composer popover, replies, resolve, and a sidebar list that stays in sync with the pins.",
  category: "Collaboration",
  tags: ["comments", "pins", "annotations", "markup", "feedback", "review", "walkthrough", "image"],
  agent: "Use for feedback on a picture, floor plan, design or screenshot. Pass \`src\`, \`alt\`, \`defaultPins\` (x and y as fractions of the image) or \`pins\` + \`onPinsChange\`, \`currentUser\` and \`now\`. For comments on text, use CommentThread instead.",
} satisfies Meta

// Same guard as daylightPhoto: respect a Vite base path when there is one.
const BASE = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/"
const PHOTO = \`\${BASE}photos/daylight/halcyon.jpg\`

const NOW = new Date(2026, 10, 28, 15, 0).getTime()
const min = (m: number) => NOW - m * 60_000

const PINS: CommentPinData[] = [
  {
    id: "p1",
    x: 0.025,
    y: 0.27,
    author: { name: "Theo Park" },
    body: "Skylight seal is stained on the inside edge. Check for a leak before we clean the frame.",
    createdAt: min(140),
    replies: [{ id: "p1r1", author: { name: "Rosa Delgado" }, body: "Booked the roofer for Tuesday at 9.", createdAt: min(95) }],
  },
  {
    id: "p2",
    x: 0.49,
    y: 0.86,
    author: { name: "Dana Ortiz" },
    body: "Parquet around the bench needs a buff and a second coat of oil. Allow 24 h before furniture goes back.",
    createdAt: min(62),
  },
  {
    id: "p3",
    x: 0.735,
    y: 0.27,
    author: { name: "Theo Park" },
    body: "Loose ceiling wire by the right beam. Electrician to cap it.",
    createdAt: min(60 * 26),
    resolved: true,
  },
]

export default function Example() {
  return (
    <div className="flex w-full max-w-4xl flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <span aria-hidden className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <MapPin className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold tracking-tight">Halcyon Lofts · Unit 4B attic walkthrough</h2>
          <p className="text-xs text-muted-foreground">Move-out inspection, Nov 28 · Northwind Cleaning</p>
        </div>
        <AvatarGroup people={[{ name: "Theo Park" }, { name: "Dana Ortiz" }, { name: "Rosa Delgado" }]} size="xs" />
      </div>
      <CommentPins src={PHOTO} alt="Empty attic room with oak beams, three glass doors and a slatted bench on a parquet floor" defaultPins={PINS} currentUser={{ name: "Rosa Delgado" }} now={NOW} title="Walkthrough notes" />
    </div>
  )
}
`;export{e as default};