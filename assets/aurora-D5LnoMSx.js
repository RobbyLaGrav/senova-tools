var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight } from "@/components/ui/icons"
import { Aurora } from "@/components/ui/aurora"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Aurora",
  description: "A section background of soft, slowly drifting aurora light, coloured from your theme tokens.",
  category: "Motion",
  tags: ["background", "gradient", "hero", "blur", "glow", "mesh gradient"],
  agent: "Wrap hero content in <Aurora className='py-24'>. palette: aurora (chart colours), brand, mono. intensity 0-1, speed (s per cycle, higher is calmer), fade toward the bottom. It owns its background and clips overflow.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-full min-w-0 max-w-4xl gap-4 @2xl:grid-cols-[1.6fr_1fr]">
      <Aurora className="rounded-2xl border" contentClassName="flex min-h-[340px] flex-col items-center justify-center px-5 text-center @md:px-8">
        <span className="rounded-full border bg-background/60 px-3 py-1 text-xs font-medium backdrop-blur">Orbit 3.0 is here</span>
        <h2 className="mt-5 max-w-md text-balance text-3xl font-semibold @md:text-4xl leading-tight tracking-tight">Plan, build and launch in one quiet place</h2>
        <p className="mt-3 max-w-sm text-muted-foreground">Roadmaps, docs and releases that stay in sync while you work.</p>
        <Button className="mt-6" onPress={() => toast.success("Welcome to Orbit 3.0", { description: "Your workspace is ready. Start with a roadmap template." })}>Get started <ArrowRight /></Button>
      </Aurora>
      <div className="grid gap-4 @md:grid-cols-2 @2xl:grid-cols-1">
        <Aurora palette="brand" intensity={1} speed={14} className="rounded-2xl border" contentClassName="flex h-full min-h-[160px] items-end p-5">
          <p className="text-sm font-medium">palette="brand"</p>
        </Aurora>
        <Aurora palette="mono" fade={false} className="rounded-2xl border" contentClassName="flex h-full min-h-[160px] items-end p-5">
          <p className="text-sm font-medium">palette="mono"</p>
        </Aurora>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};