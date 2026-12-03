var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Check, Copy, Download, FileArchive, FileImage, FileText, Mail } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Press kit: logos, colours and downloads",
  description: "Brand and press page: logo lockups on light, dark and brand backgrounds, click-to-copy brand colours, type specimen, company boilerplate with copy, fact sheet and asset downloads.",
  category: "Content",
  tags: ["press kit", "brand", "media kit", "logos", "colors", "downloads", "brand guidelines", "newsroom"],
  agent: "Use for /press or /brand pages. Replace the Logo SVG, COLORS (name, hex, oklch), FACTS, BOILERPLATE and DOWNLOADS. Swatches copy their hex value on click.",
  height: 1500,
} satisfies Meta

const COLORS = [
  { name: "Midnight", hex: "#14123A", fg: "#FFFFFF", role: "Primary text, dark surfaces" },
  { name: "Ember", hex: "#FF5A36", fg: "#FFFFFF", role: "Brand accent, CTAs" },
  { name: "Lilac", hex: "#B9A7FF", fg: "#14123A", role: "Illustrations, highlights" },
  { name: "Paper", hex: "#F6F3EE", fg: "#14123A", role: "Light surfaces" },
]

const FACTS = [
  { k: "Founded", v: "2020, Amsterdam" },
  { k: "Team", v: "86 people, 19 countries" },
  { k: "Customers", v: "12,000+ teams" },
  { k: "Funding", v: "$62M (Index, Accel)" },
]

const BOILERPLATE = "Orbit is the logistics operating system for modern freight companies. More than 12,000 teams use Orbit to plan routes, track shipments and get paid faster. Founded in 2020 and headquartered in Amsterdam, Orbit is backed by Index Ventures and Accel."

const DOWNLOADS = [
  { icon: FileArchive, name: "Complete press kit", meta: "ZIP · 48 MB" },
  { icon: FileImage, name: "Logos (SVG, PNG)", meta: "ZIP · 3.2 MB" },
  { icon: FileImage, name: "Product screenshots", meta: "ZIP · 31 MB" },
  { icon: FileImage, name: "Founder photos", meta: "ZIP · 12 MB" },
  { icon: FileText, name: "Brand guidelines", meta: "PDF · 6.4 MB" },
]

function Logo({ color, mark }: { color: string; mark: string }) {
  return (
    <svg viewBox="0 0 168 40" className="h-9 w-auto" role="img" aria-label="Orbit logo">
      <circle cx="20" cy="20" r="14" fill="none" stroke={color} strokeWidth="5" />
      <circle cx="31" cy="9" r="5" fill={mark} />
      <text x="46" y="29" fontSize="27" fontWeight="650" letterSpacing="-1" fill={color} fontFamily="var(--font-sans)">orbit</text>
    </svg>
  )
}

function Swatch({ c }: { c: (typeof COLORS)[number] }) {
  const [copied, setCopied] = React.useState(false)
  return (
    <AriaButton
      onPress={() => { navigator.clipboard?.writeText(c.hex).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1400) }}
      aria-label={\`Copy \${c.name} \${c.hex}\`}
      className="group flex flex-col overflow-hidden rounded-2xl border text-left outline-none transition-shadow data-[hovered]:shadow-md data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
    >
      <span className="relative flex h-32 items-end justify-between p-4" style={{ background: c.hex, color: c.fg }}>
        <span className="text-lg font-semibold">{c.name}</span>
        <span className="flex items-center gap-1 rounded-md bg-black/10 px-1.5 py-0.5 text-xs opacity-0 backdrop-blur transition-opacity group-data-[hovered]:opacity-100 group-data-[focus-visible]:opacity-100">
          {copied ? <><Check className="size-3" />Copied</> : <><Copy className="size-3" />Copy</>}
        </span>
      </span>
      <span className="flex items-center justify-between bg-card px-4 py-3">
        <span className="font-mono text-sm">{c.hex}</span>
        <span className="text-xs text-muted-foreground">{c.role}</span>
      </span>
    </AriaButton>
  )
}

function saveLogo(from: Element, fmt: string, label: string) {
  const svg = from.closest(".overflow-hidden")?.querySelector("svg")
  if (!svg) return
  const name = \`orbit-logo-\${label.toLowerCase().replace(/\\s+/g, "-")}\`
  const xml = new XMLSerializer().serializeToString(svg)
  const save = (href: string, file: string) => { const a = document.createElement("a"); a.href = href; a.download = file; a.click() }
  if (fmt === "SVG") {
    const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml" }))
    save(url, \`\${name}.svg\`)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } else {
    const img = new Image()
    const box = svg.getBoundingClientRect()
    img.onload = () => {
      const c = document.createElement("canvas")
      c.width = Math.round(box.width * 4); c.height = Math.round(box.height * 4)
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height)
      save(c.toDataURL("image/png"), \`\${name}.png\`)
    }
    img.src = \`data:image/svg+xml;charset=utf-8,\${encodeURIComponent(xml)}\`
  }
  toast.success(\`Saved \${name}.\${fmt.toLowerCase()}\`)
}

export default function ContentPressKit() {
  const [got, setGot] = React.useState<Record<string, "busy" | "done">>({})
  const download = (name: string, meta: string) => {
    setGot((g) => ({ ...g, [name]: "busy" }))
    setTimeout(() => { setGot((g) => ({ ...g, [name]: "done" })); toast.success(\`\${name} downloaded\`, { description: meta }) }, 900)
  }
  return (
    <section className="bg-background px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">Press & brand</p>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Orbit press kit</h2>
            <p className="mt-3 max-w-xl text-lg text-muted-foreground">Everything you need to write about Orbit. Please don't modify the logo or use it to imply endorsement.</p>
          </div>
          <Button size="lg" isPending={got.all === "busy"} onPress={() => download("all", "Complete press kit · ZIP · 48 MB")}>{got.all === "done" ? <Check /> : <Download />}Download everything</Button>
        </div>

        <h3 className="mt-16 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Logo</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            { bg: "#F6F3EE", color: "#14123A", mark: "#FF5A36", label: "On light" },
            { bg: "#14123A", color: "#FFFFFF", mark: "#FF5A36", label: "On dark" },
            { bg: "#FF5A36", color: "#FFFFFF", mark: "#14123A", label: "On brand" },
          ].map((l) => (
            <div key={l.label} className="overflow-hidden rounded-2xl border">
              <div className="grid h-44 place-items-center" style={{ background: l.bg }}><Logo color={l.color} mark={l.mark} /></div>
              <div className="flex items-center justify-between bg-card px-4 py-2.5 text-sm">
                <span className="text-muted-foreground">{l.label}</span>
                <span className="flex gap-1">{["SVG", "PNG"].map((f) => <Button key={f} variant="ghost" size="xs" onPress={(e) => saveLogo(e.target as Element, f, l.label)}>{f}</Button>)}</span>
              </div>
            </div>
          ))}
        </div>

        <h3 className="mt-16 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Colours</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{COLORS.map((c) => <Swatch key={c.name} c={c} />)}</div>

        <div className="mt-16 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border bg-card p-6">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Typography</h3>
            <div className="mt-6 flex items-end gap-6">
              <span className="text-8xl font-semibold leading-none tracking-tighter">Aa</span>
              <div className="pb-2">
                <p className="font-semibold">Geist</p>
                <p className="text-sm text-muted-foreground">Headlines and UI · 400, 500, 650</p>
              </div>
            </div>
            <p className="mt-6 break-all font-mono text-sm text-muted-foreground">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789</p>
          </div>
          <div className="flex flex-col rounded-2xl border bg-card p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Boilerplate</h3>
              <CopyButton value={BOILERPLATE} label="Copy text" size="xs" variant="outline" />
            </div>
            <p className="mt-4 flex-1 text-pretty leading-relaxed">{BOILERPLATE}</p>
            <dl className="mt-6 grid grid-cols-2 gap-4 border-t pt-5 sm:grid-cols-4">
              {FACTS.map((f) => <div key={f.k}><dt className="text-xs text-muted-foreground">{f.k}</dt><dd className="mt-0.5 text-sm font-medium">{f.v}</dd></div>)}
            </dl>
          </div>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-[1fr_20rem]">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Downloads</h3>
            <ul className="mt-4 divide-y rounded-2xl border">
              {DOWNLOADS.map((d, i) => (
                <li key={d.name} className="flex items-center gap-4 px-5 py-3.5">
                  <span className={cn("grid size-9 place-items-center rounded-lg", i === 0 ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}><d.icon className="size-4" /></span>
                  <span className="flex-1"><span className="block text-sm font-medium">{d.name}</span><span className="text-xs text-muted-foreground">{d.meta}</span></span>
                  <Button variant="outline" size="sm" aria-label={\`Download \${d.name}\`} isPending={got[d.name] === "busy"} onPress={() => download(d.name, d.meta)}>{got[d.name] === "done" ? <Check /> : <Download />}<span className="hidden sm:inline">{got[d.name] === "done" ? "Downloaded" : "Download"}</span></Button>
                </li>
              ))}
            </ul>
          </div>
          <div className="self-start rounded-2xl bg-foreground p-6 text-background lg:mt-9">
            <Mail className="size-5" />
            <p className="mt-4 text-lg font-semibold tracking-tight">Press enquiries</p>
            <p className="mt-1 text-sm text-background/70">Interviews, data requests and embargoed news. We reply within one working day.</p>
            <p className="mt-5 font-mono text-sm">press@orbit.io</p>
          </div>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};