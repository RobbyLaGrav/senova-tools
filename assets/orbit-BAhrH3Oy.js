var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Cloud, Database, GitBranch, Mail, MessageSquare, Shield, Terminal, Zap } from "@/components/ui/icons"
import type { ReactNode } from "react"
import { Orbit } from "@/components/ui/orbit"
import { GitHubIcon, GoogleIcon } from "@/components/ui/brand-icons"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Orbit",
  description: "Icons travelling around a centre on circular paths, evenly spaced and always upright.",
  category: "Motion",
  tags: ["orbiting circles", "integrations", "icons", "circle", "rotate", "hero"],
  agent: "Stack several <Orbit radius duration reverse> inside a \`relative\` square with a centre element. Children are the orbiting items (icons, avatars). itemSize, offset (start angle), path (dashed ring), pauseOnHover. Great for integrations sections.",
} satisfies Meta

function Chip({ children }: { children: ReactNode }) {
  return <span className="flex size-full items-center justify-center rounded-full border bg-card text-foreground/80 shadow-sm [&_svg]:size-[45%]">{children}</span>
}

export default function Example() {
  return (
    <div className="relative size-[360px]">
      <div className="absolute inset-0 m-auto flex size-20 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-from to-brand-to text-2xl font-semibold text-white shadow-xl shadow-brand-to/30">
        S
      </div>
      <Orbit radius={80} duration={18} itemSize={34}>
        <Chip><Zap /></Chip>
        <Chip><Database /></Chip>
        <Chip><Shield /></Chip>
      </Orbit>
      <Orbit radius={150} duration={30} reverse itemSize={44} offset={20} pauseOnHover>
        <Chip><GitHubIcon /></Chip>
        <Chip><Mail /></Chip>
        <Chip><GoogleIcon /></Chip>
        <Chip><MessageSquare /></Chip>
        <Chip><Cloud /></Chip>
        <Chip><Terminal /></Chip>
        <Chip><GitBranch /></Chip>
      </Orbit>
    </div>
  )
}
`;export{e as default};