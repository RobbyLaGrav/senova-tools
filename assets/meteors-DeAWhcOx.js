var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Meteors } from "@/components/ui/meteors"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Meteors",
  description: "Falling meteor streaks for dark hero sections, launch announcements and empty states.",
  category: "Motion",
  tags: ["shooting stars", "background", "space", "hero", "streaks", "decoration"],
  agent: "Place <Meteors /> inside a \`relative overflow-hidden\` container. count, angle (215 falls down-left), speed [min, max] seconds, tail length px. Looks best on dark or card surfaces; keep count modest.",
} satisfies Meta

export default function Example() {
  return (
    <div className="dark relative flex h-[340px] w-full max-w-3xl flex-col items-center justify-center overflow-hidden rounded-2xl border bg-background px-6 text-center text-foreground">
      <Meteors count={22} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-primary/15 to-transparent" />
      <p className="relative text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Launch week · Day 3</p>
      <h2 className="relative mt-3 max-w-lg text-balance text-4xl font-semibold tracking-tight">Edge functions, now in every region</h2>
      <p className="relative mt-3 max-w-md text-muted-foreground">Cold starts under 10ms, anywhere your users are.</p>
      <Button className="relative mt-6" variant="secondary" onPress={() => toast.info("Opening the Day 3 announcement", { description: "Edge functions are live in all 32 regions." })}>Read the announcement</Button>
      <Toaster />
    </div>
  )
}
`;export{e as default};