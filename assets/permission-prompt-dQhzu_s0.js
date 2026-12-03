var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Bell, Camera, CalendarCheck, ChevronRight, MapPin, RotateCcw, Sparkles } from "@/components/ui/icons"
import { PermissionPrompt, type PermissionKind, type PermissionResult } from "@/components/ui/permission-prompt"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Permission Prompt",
  description: "An honest pre-permission sheet shown before the browser asks for notifications, location or the camera: what you get, Allow or Not now, then the real result, with steps to turn it back on when it's blocked. Wired to the real web APIs with feature detection, or simulated for demos.",
  category: "Mobile",
  tags: ["mobile", "permission", "pre-permission", "notifications", "location", "geolocation", "camera", "getUserMedia", "onboarding", "consent", "priming", "phone"],
  agent: "Show it in context, right when the person tries the feature (tap 'Get arrival alerts', then ask), never as a wall at launch. Props: \`kind\` ('notifications' | 'location' | 'camera'), \`title\`/\`description\`/\`benefits\` to override the copy, \`variant\` ('sheet' | 'screen'), \`simulate\` (true shows a labelled stand-in prompt; an outcome resolves to it), \`onResult({ outcome, reason })\`, \`onNotNow\`, \`isOpen\`/\`onOpenChange\`, \`contained\` for a phone frame, \`haptics\`. It checks the existing state first and skips to Allowed or Blocked when already decided. \`requestPermission(kind)\` and \`queryPermission(kind)\` are exported for your own UI.",
} satisfies Meta

type Status = "off" | "on" | "blocked" | "later" | "unavailable"

const ROWS: { kind: PermissionKind; icon: typeof Bell; title: string; hint: string }[] = [
  { kind: "notifications", icon: Bell, title: "Arrival alerts", hint: "A heads-up before Maya arrives" },
  { kind: "location", icon: MapPin, title: "Nearby pros", hint: "Sort your next booking by distance" },
  { kind: "camera", icon: Camera, title: "Job photos", hint: "Show Maya the oven and patio door" },
]

const STATUS: Record<Status, { label: string; variant: "secondary" | "success" | "warning" | "outline" }> = {
  off: { label: "Off", variant: "secondary" },
  on: { label: "On", variant: "success" },
  blocked: { label: "Blocked", variant: "warning" },
  later: { label: "Later", variant: "outline" },
  unavailable: { label: "Unavailable", variant: "outline" },
}

const NAMES: Record<PermissionKind, string> = { notifications: "Notifications", location: "Location", camera: "Camera" }

function clock() {
  return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" })
}

export default function Example() {
  const [open, setOpen] = React.useState<PermissionKind | null>(null)
  const [real, setReal] = React.useState(false)
  const [haptics, setHaptics] = React.useState(false)
  const [status, setStatus] = React.useState<Record<PermissionKind, Status>>({ notifications: "off", location: "off", camera: "off" })
  const [log, setLog] = React.useState<{ at: string; text: string }[]>([])
  const [canVibrate, setCanVibrate] = React.useState(false)
  React.useEffect(() => setCanVibrate(typeof navigator.vibrate === "function"), [])

  const note = (text: string) => setLog((l) => [{ at: clock(), text }, ...l].slice(0, 4))
  const set = (kind: PermissionKind, s: Status) => setStatus((cur) => ({ ...cur, [kind]: s }))
  const onResult = (kind: PermissionKind, r: PermissionResult) => {
    const s: Status = r.outcome === "granted" ? "on" : r.outcome === "denied" ? "blocked" : r.outcome === "unsupported" ? "unavailable" : "off"
    set(kind, s)
    note(\`\${NAMES[kind]}: \${r.outcome}\${real ? "" : " (simulated)"}\`)
  }

  return (
    <div className="flex w-full flex-col items-center gap-8 @[680px]:flex-row @[680px]:items-center @[680px]:justify-center @[680px]:gap-12">
      <div className="w-[300px] max-w-full shrink-0">
        <DeviceFrame width={300}>
          <div className="relative flex size-full flex-col bg-background">
            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-12">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">BrightNest</p>
              <h3 className="text-[22px] font-semibold tracking-tight">You're booked</h3>

              <div className="mt-3 overflow-hidden rounded-2xl border bg-card">
                <div className="flex items-center gap-3 bg-gradient-to-br from-brand-from/12 to-brand-to/15 p-3.5">
                  <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background text-primary shadow-xs">
                    <CalendarCheck className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-semibold">Deep clean, 2 bed</span>
                    <span className="block text-[12px] text-muted-foreground">Thu, Dec 4 · 2:00 to 5:00 PM</span>
                  </span>
                </div>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-2 p-3.5 text-[12px]">
                  <div><dt className="text-muted-foreground">Pro</dt><dd className="font-medium">Maya Okafor</dd></div>
                  <div><dt className="text-muted-foreground">Total</dt><dd className="font-medium tabular-nums">$186.00</dd></div>
                  <div className="col-span-2"><dt className="text-muted-foreground">Address</dt><dd className="truncate font-medium">418 Alder St, Apt 3</dd></div>
                </dl>
              </div>

              <p className="mt-5 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
                <Sparkles aria-hidden className="size-3.5" /> Make the visit smoother
              </p>
              <ul aria-label="Optional permissions" className="mt-2 divide-y overflow-hidden rounded-2xl border bg-card">
                {ROWS.map((r) => {
                  const st = STATUS[status[r.kind]]
                  return (
                    <li key={r.kind}>
                      <AriaButton
                        onPress={() => setOpen(r.kind)}
                        aria-label={\`\${r.title}. \${NAMES[r.kind]} is \${st.label.toLowerCase()}\`}
                        className="flex w-full cursor-default items-center gap-3 px-3.5 py-3 text-left outline-none transition-colors data-[hovered]:bg-accent/60 data-[pressed]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring"
                      >
                        <span aria-hidden className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", status[r.kind] === "on" ? "bg-success/12 text-success" : "bg-primary/10 text-primary")}>
                          <r.icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-medium">{r.title}</span>
                          <span className="block text-[11.5px] leading-snug text-muted-foreground">{r.hint}</span>
                        </span>
                        <Badge size="sm" variant={st.variant}>{st.label}</Badge>
                        <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground/60" />
                      </AriaButton>
                    </li>
                  )
                })}
              </ul>
            </div>

            {ROWS.map((r) => (
              <PermissionPrompt
                key={r.kind}
                contained
                kind={r.kind}
                variant={r.kind === "camera" ? "screen" : "sheet"}
                isOpen={open === r.kind}
                onOpenChange={(o) => !o && setOpen(null)}
                simulate={real ? false : true}
                haptics={haptics}
                onResult={(res) => onResult(r.kind, res)}
                onNotNow={() => {
                  set(r.kind, "later")
                  note(\`\${NAMES[r.kind]}: not now, the browser wasn't asked\`)
                }}
              />
            ))}
          </div>
        </DeviceFrame>
      </div>

      <aside aria-label="Demo controls" className="flex w-full max-w-[300px] flex-col gap-4 @[680px]:w-64">
        <div>
          <h4 className="text-sm font-semibold tracking-tight">Ask in context, then show the truth</h4>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            Tap a row in the phone. The sheet says what you get, and Not now never triggers the browser, so you can ask again later. A refusal shows how to turn it back on.
          </p>
        </div>
        <Switch
          isSelected={real}
          onChange={setReal}
          size="sm"
          description={real ? "Your browser asks for real. The camera switches off at once." : "A labelled stand-in prompt lets you pick Allow or Block."}
        >
          Use real browser prompt
        </Switch>
        <Switch isSelected={haptics} onChange={setHaptics} size="sm" description={canVibrate ? "A short buzz when access is allowed." : "This device can't vibrate; the check mark still animates."}>
          Vibrate on allow
        </Switch>
        <div className="rounded-xl border bg-card p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground">Results</p>
            <Button
              size="xs"
              variant="ghost"
              isDisabled={!log.length && Object.values(status).every((s) => s === "off")}
              onPress={() => {
                setStatus({ notifications: "off", location: "off", camera: "off" })
                setLog([])
              }}
            >
              <RotateCcw aria-hidden /> Reset
            </Button>
          </div>
          {log.length ? (
            <ul aria-live="polite" className="mt-1.5 flex flex-col gap-1.5 text-[13px]">
              {log.map((e, i) => (
                <li key={e.at + i} className="flex justify-between gap-3">
                  <span className="min-w-0">{e.text}</span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">{e.at}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p aria-live="polite" className="mt-1.5 text-[13px] text-muted-foreground">Nothing asked yet.</p>
          )}
        </div>
      </aside>
    </div>
  )
}
`;export{e as default};