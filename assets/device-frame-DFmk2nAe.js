var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Bell, Home, Search, User } from "@/components/ui/icons"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Sparkline } from "@/components/ui/sparkline"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Device Frame",
  description: "Phone, tablet and laptop mockups in pure CSS that frame any content as the screen, for marketing sections and docs.",
  category: "Media",
  tags: ["mockup", "device", "phone", "iphone", "laptop", "tablet", "frame", "marketing"],
  agent: "Props: device ('phone'|'tablet'|'laptop'), width, statusBar, screenClassName. Children fill the screen: build a small CSS mockup, never load a screenshot from the network. Pair with BrowserFrame for web apps.",
} satisfies Meta

function PhoneApp() {
  return (
    <div className="flex size-full flex-col bg-background pt-[18%] text-[11px]">
      <div className="px-4">
        <p className="text-muted-foreground">Good morning, Ana</p>
        <p className="text-lg font-semibold tracking-tight">$12,480.22</p>
        <p className="font-medium text-success">+$320.40 today</p>
      </div>
      <div className="mx-4 mt-3 rounded-xl border bg-card p-3">
        <Sparkline data={[8, 9, 8.6, 9.4, 10.2, 9.9, 10.8, 11.6, 11.2, 12.4]} type="area" width="100%" height={56} label="Balance trend" />
      </div>
      <div className="mt-3 flex flex-col gap-2 px-4">
        {[["Figma", "−$45.00"], ["Payroll", "+$4,200.00"], ["Blue Bottle", "−$6.50"]].map(([n, a]) => (
          <div key={n} className="flex items-center justify-between rounded-lg bg-muted/60 px-3 py-2">
            <span className="font-medium">{n}</span>
            <span className={a!.startsWith("+") ? "tabular-nums text-success" : "tabular-nums"}>{a}</span>
          </div>
        ))}
      </div>
      <div className="mt-auto flex justify-around border-t bg-card py-3 text-muted-foreground [&_svg]:size-4">
        <Home className="text-primary" /> <Search /> <Bell /> <User />
      </div>
    </div>
  )
}

function LaptopApp() {
  return (
    <div className="flex size-full text-[9px]">
      <div className="hidden w-1/4 flex-col gap-1.5 border-r bg-muted/50 p-2.5 @xs:flex">
        <div className="mb-1 h-2 w-3/4 rounded-full bg-gradient-to-r from-brand-from to-brand-to" />
        {["Overview", "Customers", "Billing", "Reports", "Settings"].map((l, i) => (
          <span key={l} className={i === 0 ? "truncate rounded bg-background px-1.5 py-1 font-medium shadow-xs" : "truncate px-1.5 py-1 text-muted-foreground"}>{l}</span>
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="text-xs font-semibold tracking-tight">Overview</p>
        <div className="grid grid-cols-3 gap-2">
          {[["MRR", "$84.2K"], ["Customers", "1,284"], ["Churn", "1.8%"]].map(([l, v]) => (
            <div key={l} className="rounded-md border bg-card p-2">
              <p className="truncate text-muted-foreground">{l}</p>
              <p className="whitespace-nowrap text-sm font-semibold tabular-nums">{v}</p>
            </div>
          ))}
        </div>
        <div className="flex-1 rounded-md border bg-card p-2">
          <Sparkline data={[4, 5, 4.6, 6, 6.4, 7.2, 6.9, 8.1, 8.8, 9.6, 9.2, 10.4]} type="area" width="100%" height="100%" label="MRR trend" />
        </div>
      </div>
    </div>
  )
}

export default function Example() {
  return (
    <div className="flex w-full max-w-4xl flex-wrap items-end justify-center gap-8">
      <DeviceFrame device="laptop" width={440}>
        <LaptopApp />
      </DeviceFrame>
      <DeviceFrame device="phone" width={200}>
        <PhoneApp />
      </DeviceFrame>
    </div>
  )
}
`;export{e as default};