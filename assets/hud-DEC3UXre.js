var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { Camera, CloudUpload, MapPin, RefreshCw, Save } from "@/components/ui/icons"
import { Hud, useHud } from "@/components/ui/hud"
import { DeviceFrame } from "@/components/ui/device-frame"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "HUD",
  description: "A heads-up status overlay in the middle of the screen: loading spinner, drawn success check, drawn error cross and a progress ring with %. One \`useHud()\` controller takes the same HUD from Saving… to Saved; it auto-dismisses (except loading), stays out of the way of taps unless blocking, and announces politely.",
  category: "Mobile",
  tags: ["mobile", "hud", "heads-up", "progress", "loading", "spinner", "success", "saved", "overlay", "status", "phone", "haptics"],
  agent: "Use for a quick, glanceable result of an action the person just took (Saved, Copied, Uploaded 100%, Sync failed). \`const hud = useHud({ duration, haptics })\` then \`hud.show({ label: 'Saving…' })\`, \`hud.update({ progress })\`, \`hud.success('Saved')\`, \`hud.error('Couldn't sync', { detail })\`, \`hud.dismiss()\`; render \`<Hud hud={hud} contained blocking? />\`. Loading never auto-dismisses; progress dismisses after reaching 100. Use a toast instead when there's an Undo or text to read, and inline status for anything long-running.",
} satisfies Meta

const DURATIONS = { short: 1000, normal: 1600, long: 3000 } as const
const PHOTOS = ["Front porch", "Gutter, north side", "Water heater label", "Attic vent", "Breaker panel", "Crawlspace door"]
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function Example() {
  const [speed, setSpeed] = React.useState<keyof typeof DURATIONS>("normal")
  const [blocking, setBlocking] = React.useState(false)
  const [haptics, setHaptics] = React.useState(false)
  const hud = useHud({ duration: DURATIONS[speed], haptics })
  const [notes, setNotes] = React.useState("Roof looks sound. Two loose shingles over the garage; recommend resealing before winter.")
  const [savedText, setSavedText] = React.useState(notes)
  const [savedAt, setSavedAt] = React.useState<string | null>(null)
  const [uploaded, setUploaded] = React.useState(0)
  const [busy, setBusy] = React.useState<null | "save" | "upload" | "sync">(null)
  const [syncFailed, setSyncFailed] = React.useState(false)
  const [canVibrate, setCanVibrate] = React.useState(true)
  React.useEffect(() => setCanVibrate("vibrate" in navigator), [])

  const save = async () => {
    setBusy("save")
    hud.show({ label: "Saving…" })
    await wait(900)
    setSavedText(notes)
    setSavedAt("9:41 AM")
    hud.success("Saved", { detail: "Visit report" })
    setBusy(null)
  }

  const upload = async () => {
    setBusy("upload")
    setUploaded(0)
    hud.show({ kind: "progress", label: "Uploading", detail: \`0 of \${PHOTOS.length} photos\`, progress: 0 })
    for (let i = 1; i <= PHOTOS.length; i++) {
      await wait(380)
      setUploaded(i)
      hud.update({ progress: (i / PHOTOS.length) * 100, detail: \`\${i} of \${PHOTOS.length} photos\`, label: i === PHOTOS.length ? "Uploaded" : "Uploading" })
    }
    setBusy(null)
  }

  const sync = async () => {
    setBusy("sync")
    hud.show({ label: "Syncing…", detail: "Northwind Inspections" })
    await wait(1100)
    hud.error("Couldn't sync", { detail: "The server didn't answer. Try again on Wi-Fi." })
    setSyncFailed(true)
    setBusy(null)
  }

  const dirty = notes !== savedText

  return (
    <div className="flex w-full flex-col items-center gap-8 @3xl:flex-row @3xl:items-center @3xl:justify-center @3xl:gap-12">
      <div className="w-[300px] max-w-full shrink-0">
        <DeviceFrame width={300}>
          <div className="relative flex size-full flex-col bg-muted/40 pt-[13%]">
            <div className="flex items-center justify-between gap-2 px-4 pb-3">
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Visit · Thu 14 Nov</p>
                <h2 className="truncate text-[18px] font-semibold tracking-tight">14 Orchard Lane</h2>
              </div>
              <AriaButton
                onPress={save}
                isDisabled={!!busy}
                className="flex h-8 shrink-0 cursor-default items-center gap-1.5 rounded-full bg-primary px-3 text-[13px] font-semibold text-primary-foreground shadow-sm outline-none data-[disabled]:opacity-50 data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-4"
              >
                <Save aria-hidden /> Save
              </AriaButton>
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 pb-3">
              <section className="rounded-2xl bg-background p-3 shadow-xs">
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="hud-notes" className="text-[12px] font-semibold">Inspector notes</label>
                  <span className={cn("text-[11px]", dirty ? "font-medium text-warning" : "text-muted-foreground")}>
                    {dirty ? "Unsaved" : savedAt ? \`Saved \${savedAt}\` : "Draft"}
                  </span>
                </div>
                <textarea
                  id="hud-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  className="w-full resize-none rounded-lg bg-muted/50 px-2.5 py-2 text-[13px] leading-snug outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                />
                <p className="mt-1.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                  <MapPin aria-hidden className="size-3" /> Portland, OR · Client: Dana Whitfield
                </p>
              </section>

              <section className="rounded-2xl bg-background p-3 shadow-xs">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-[12px] font-semibold">Photos</h3>
                  <span className="text-[11px] tabular-nums text-muted-foreground">{uploaded} of {PHOTOS.length} uploaded</span>
                </div>
                <ul className="grid grid-cols-3 gap-1.5">
                  {PHOTOS.map((p, i) => (
                    <li
                      key={p}
                      title={p}
                      className={cn(
                        "relative flex aspect-[4/3] items-center justify-center rounded-lg bg-gradient-to-br text-white/80 transition-opacity",
                        ["from-chart-1/60 to-chart-2/40", "from-chart-2/60 to-info/40", "from-warning/60 to-chart-4/40", "from-chart-3/50 to-muted-foreground/30", "from-info/60 to-chart-1/30", "from-success/50 to-chart-2/30"][i],
                        i < uploaded ? "opacity-100" : "opacity-45",
                      )}
                    >
                      <Camera aria-hidden className="size-4" />
                      {i < uploaded ? <span aria-hidden className="absolute right-1 top-1 size-2 rounded-full bg-success ring-2 ring-background" /> : null}
                      <span className="sr-only">{p}{i < uploaded ? ", uploaded" : ", waiting"}</span>
                    </li>
                  ))}
                </ul>
                <AriaButton
                  onPress={upload}
                  isDisabled={!!busy}
                  className="mt-2.5 flex h-9 w-full cursor-default items-center justify-center gap-1.5 rounded-xl bg-primary/10 text-[13px] font-semibold text-primary outline-none data-[disabled]:opacity-50 data-[pressed]:scale-[0.98] data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-4"
                >
                  <CloudUpload aria-hidden /> {uploaded === PHOTOS.length ? "Upload again" : \`Upload \${PHOTOS.length} photos\`}
                </AriaButton>
              </section>

              <section className="flex items-center justify-between gap-2 rounded-2xl bg-background p-3 shadow-xs">
                <div className="min-w-0">
                  <h3 className="text-[12px] font-semibold">Office sync</h3>
                  <p className={cn("truncate text-[11px]", syncFailed ? "font-medium text-destructive" : "text-muted-foreground")}>
                    {syncFailed ? "Last attempt failed · 9:41 AM" : "Last synced yesterday, 5:12 PM"}
                  </p>
                </div>
                <AriaButton
                  onPress={sync}
                  isDisabled={!!busy}
                  className="flex h-8 shrink-0 cursor-default items-center gap-1.5 rounded-full bg-muted px-3 text-[13px] font-medium outline-none data-[disabled]:opacity-50 data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring [&_svg]:size-3.5"
                >
                  <RefreshCw aria-hidden /> {syncFailed ? "Retry" : "Sync"}
                </AriaButton>
              </section>
            </div>

            <Hud hud={hud} contained blocking={blocking} />
          </div>
        </DeviceFrame>
      </div>

      <aside aria-label="HUD settings" className="flex w-full max-w-[300px] flex-col gap-4 @3xl:w-64">
        <div className="flex flex-col gap-2">
          <span id="hud-speed" className="text-xs font-medium text-muted-foreground">Auto-dismiss after</span>
          <SegmentedControl aria-labelledby="hud-speed" size="sm" fullWidth value={speed} onChange={(v) => setSpeed(v as keyof typeof DURATIONS)}>
            <SegmentedControlItem value="short">1 s</SegmentedControlItem>
            <SegmentedControlItem value="normal">1.6 s</SegmentedControlItem>
            <SegmentedControlItem value="long">3 s</SegmentedControlItem>
          </SegmentedControl>
        </div>
        <Switch size="sm" isSelected={blocking} onChange={setBlocking} description="Taps behind wait until it's done">
          Block input while showing
        </Switch>
        <Switch size="sm" isSelected={haptics} onChange={setHaptics} description={canVibrate ? "A short buzz on success and error" : "This browser can't vibrate; the check and cross still show"}>
          Haptics
        </Switch>
        <ul className="flex flex-col gap-1.5 text-[13px] text-muted-foreground">
          <li><span className="font-medium text-foreground">Save</span> morphs one HUD from Saving… to a drawn check.</li>
          <li><span className="font-medium text-foreground">Upload</span> fills a ring to 100%, then leaves.</li>
          <li><span className="font-medium text-foreground">Sync</span> fails with a cross and a reason.</li>
        </ul>
        <p className="text-[12px] text-muted-foreground">
          {hud.state ? <>Showing: <span className="font-medium text-foreground">{hud.state.kind}</span></> : "Idle: screen readers hear each status politely."}
        </p>
      </aside>
    </div>
  )
}
`;export{e as default};