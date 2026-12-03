var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight, Heart, Search } from "@/components/ui/icons"
import { GitHubIcon } from "@/components/ui/brand-icons"
import { Magnetic } from "@/components/ui/magnetic"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Magnetic",
  description: "A wrapper that pulls its child toward the cursor when nearby and springs it back on leave.",
  category: "Motion",
  tags: ["cursor", "hover", "button", "attract", "pointer", "micro-interaction"],
  agent: "Wrap a single CTA button or icon: <Magnetic><Button/></Magnetic>. strength (0-1, default 0.35) and radius (px of extra pull area). Use on one or two hero elements, not whole toolbars.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex flex-col items-center gap-12">
      <Magnetic strength={0.4} radius={80}>
        <Button size="xl" variant="gradient">Start building <ArrowRight /></Button>
      </Magnetic>
      <div className="flex items-center gap-6">
        {[Search, Heart, GitHubIcon].map((Icon, i) => (
          <Magnetic key={i} strength={0.5}>
            <Button variant="outline" size="icon-lg" className="rounded-full" aria-label={["Search", "Like", "Repository"][i]}>
              <Icon />
            </Button>
          </Magnetic>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">Move your cursor near the buttons</p>
    </div>
  )
}
`;export{e as default};