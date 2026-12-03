var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Activity, Flame, Star } from "@/components/ui/icons"
import { AppleIcon } from "@/components/ui/brand-icons"
import type { Meta } from "@/lib/meta"
import { Toaster, toast } from "@/components/ui/toast"

export const meta = {
  title: "CTA: app download",
  description: "Mobile app download CTA with App Store and Google Play badges, a scannable QR tile, ratings, and a CSS phone mockup showing a run summary.",
  category: "Marketing",
  tags: ["cta", "app download", "mobile", "app store", "google play", "qr code", "phone"],
  agent: "Use on mobile-app landing pages. Replace the badge hrefs and the QR pattern (generated) with your real links/QR. Phone content is a CSS mockup.",
  height: 740,
} satisfies Meta

/** Deterministic pseudo-QR pattern (decorative). Replace with a real QR SVG. */
function QrPattern() {
  const n = 21
  const cells: [number, number][] = []
  let seed = 7
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    seed = (seed * 9301 + 49297) % 233280
    const finder = (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7)
    if (!finder && seed / 233280 > 0.52) cells.push([x, y])
  }
  const finder = (x: number, y: number) => (
    <g key={\`\${x}-\${y}\`}>
      <rect x={x} y={y} width={7} height={7} rx={1.5} fill="currentColor" />
      <rect x={x + 1} y={y + 1} width={5} height={5} rx={1} className="fill-card" />
      <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.6} fill="currentColor" />
    </g>
  )
  return (
    <svg viewBox={\`0 0 \${n} \${n}\`} className="size-full" aria-hidden>
      {cells.map(([x, y]) => <rect key={\`\${x}.\${y}\`} x={x + 0.08} y={y + 0.08} width={0.84} height={0.84} rx={0.25} fill="currentColor" />)}
      {finder(0, 0)}{finder(n - 7, 0)}{finder(0, n - 7)}
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
      <path d="M3.6 2.3 13.4 12l-9.8 9.7c-.4-.2-.6-.6-.6-1.1V3.4c0-.5.2-.9.6-1.1Z" fill="#34A853" />
      <path d="m16.6 15.2-3.2-3.2 3.2-3.2 3.7 2.1c1 .6 1 1.6 0 2.2l-3.7 2.1Z" fill="#FBBC04" />
      <path d="M13.4 12 3.6 21.7c.3.2.8.2 1.3-.1l11.7-6.4-3.2-3.2Z" fill="#EA4335" />
      <path d="M13.4 12 16.6 8.8 4.9 2.4c-.5-.3-1-.3-1.3-.1L13.4 12Z" fill="#4285F4" />
    </svg>
  )
}

const SPLITS = [62, 70, 55, 80, 74, 90, 68, 84]

export default function CtaAppDownload() {
  return (
    <section className="bg-background px-4 py-16 sm:px-6 sm:py-24">
      <div className="relative isolate mx-auto grid max-w-6xl items-center gap-10 overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary/[0.08] via-background to-brand-to/[0.08] px-6 pt-14 ring-1 ring-border sm:px-12 lg:grid-cols-[1.1fr_1fr] lg:pt-0">
        <div className="lg:py-20">
          <div className="flex items-center gap-2 text-sm">
            <span className="flex text-warning">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-4 fill-current" />)}</span>
            <span className="font-medium">4.9</span><span className="text-muted-foreground">· 82k ratings · Editors' Choice</span>
          </div>
          <h2 className="mt-5 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">Your coach in your pocket. Every run, every mile.</h2>
          <p className="mt-4 max-w-md text-lg text-muted-foreground">Tempo builds a plan around your schedule and adapts after every workout. Download free, upgrade when you're ready to race.</p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="flex flex-col gap-3 min-[420px]:flex-row">
              <a href="#" onClick={(e) => { e.preventDefault(); toast("Would open Tempo on the App Store") }} className="flex h-14 items-center gap-3 rounded-xl bg-foreground px-5 text-background outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-[3px] focus-visible:ring-ring">
                <AppleIcon className="size-6" />
                <span className="leading-tight"><span className="block text-[10px] opacity-75">Download on the</span><span className="block text-base font-semibold">App Store</span></span>
              </a>
              <a href="#" onClick={(e) => { e.preventDefault(); toast("Would open Tempo on Google Play") }} className="flex h-14 items-center gap-3 rounded-xl bg-foreground px-5 text-background outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-[3px] focus-visible:ring-ring">
                <PlayIcon />
                <span className="leading-tight"><span className="block text-[10px] opacity-75">Get it on</span><span className="block text-base font-semibold">Google Play</span></span>
              </a>
            </div>
            <div className="hidden items-center gap-3 rounded-xl border bg-card p-2 pr-4 sm:flex">
              <div className="size-12 text-foreground"><QrPattern /></div>
              <p className="text-xs leading-snug text-muted-foreground">Scan to<br />download</p>
            </div>
          </div>
        </div>

        <div className="relative mx-auto h-[380px] w-[260px] self-end sm:h-[440px] lg:h-[500px]">
          <div aria-hidden className="absolute inset-x-0 top-20 -z-10 h-72 rounded-full bg-gradient-to-br from-brand-from to-brand-to opacity-30 blur-3xl" />
          <div className="absolute inset-x-0 top-0 h-[540px] rounded-[2.75rem] border-[10px] border-foreground bg-card shadow-2xl">
            <div className="mx-auto mt-2 h-6 w-24 rounded-full bg-foreground" />
            <div className="px-5 pt-5">
              <p className="text-xs text-muted-foreground">Sunday long run</p>
              <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">18.42<span className="text-base font-normal text-muted-foreground"> km</span></p>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {[["5:12", "Pace"], ["1:35", "Time"], ["148", "BPM"]].map(([v, l]) => (
                  <div key={l} className="rounded-xl bg-muted py-2"><p className="text-sm font-semibold tabular-nums">{v}</p><p className="text-[10px] text-muted-foreground">{l}</p></div>
                ))}
              </div>
              <div className="mt-4 rounded-2xl bg-muted p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-medium"><Activity className="size-3 text-primary" /> Splits</p>
                <div className="mt-3 flex h-20 items-end gap-1.5">
                  {SPLITS.map((h, i) => <div key={i} className="flex-1 rounded-sm bg-gradient-to-t from-brand-from to-brand-to" style={{ height: \`\${h}%\` }} />)}
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3 rounded-2xl border p-3">
                <span className="grid size-8 place-items-center rounded-full bg-primary/10 text-primary"><Flame className="size-4" /></span>
                <div><p className="text-xs font-medium">12-week streak</p><p className="text-[10px] text-muted-foreground">Longest this year</p></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Toaster />
    </section>
  )
}
`;export{e as default};