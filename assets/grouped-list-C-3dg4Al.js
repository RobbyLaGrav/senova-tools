var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Archive, Bell, ChevronLeft, Flag, Inbox, Info, Lock, Moon, Send, Smartphone, Star, Sun, SunMoon, Trash2, Volume2 } from "@/components/ui/icons"
import { GroupedList, GroupedListButton, GroupedListItem, GroupedListOption, GroupedListSection, GroupedListSwitch } from "@/components/ui/grouped-list"
import { DeviceFrame } from "@/components/ui/device-frame"
import { ConfirmPopover } from "@/components/ui/confirm-popover"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Grouped List",
  description: "Inset grouped lists for phone settings screens: icon tiles, subtitles, trailing values, switches, checkmark choices, badges and a destructive row, with real link, button, switch and radio roles.",
  category: "Mobile",
  tags: ["mobile", "settings", "ios", "table view", "inset grouped", "list", "preferences", "menu"],
  agent: "Use for phone settings and preference screens. <GroupedList variant='inset'|'plain'> holds <GroupedListSection header footer>; rows are GroupedListItem (href = link, onPress = button, else static; value, badge, accessory 'chevron'|'check', tone='destructive'), GroupedListSwitch (isSelected/onChange) and GroupedListOption inside a section with selectionMode='single' value onChange. Use GroupedListButton as a ConfirmPopover trigger. On desktop settings pages prefer a form layout with Switch and RadioGroup.",
} satisfies Meta

type Screen = "root" | "sounds" | "account"
type Look = "light" | "dark" | "auto"

const TONES = ["Chime", "Glass", "Note", "Pulse", "Ripple"]

function NavBar({ title, onBack, headingRef }: { title: string; onBack: () => void; headingRef: React.Ref<HTMLHeadingElement> }) {
  return (
    <div className="sticky top-0 z-10 grid grid-cols-[1fr_auto_1fr] items-center border-b bg-background/85 px-1 pb-2 pt-10 backdrop-blur-md">
      <Button variant="ghost" size="sm" onPress={onBack} className="justify-self-start px-1.5 text-[15px] text-primary">
        <ChevronLeft className="size-5" /> Settings
      </Button>
      <h3 ref={headingRef} tabIndex={-1} className="text-[15px] font-semibold outline-none">{title}</h3>
      <span />
    </div>
  )
}

function SettingsPhone() {
  const [screen, setScreen] = React.useState<Screen>("root")
  const [dir, setDir] = React.useState<"in" | "back">("in")
  const [signedIn, setSignedIn] = React.useState(true)
  const [allow, setAllow] = React.useState(true)
  const [badges, setBadges] = React.useState(true)
  const [quiet, setQuiet] = React.useState(false)
  const [vibrate, setVibrate] = React.useState(true)
  const [tone, setTone] = React.useState("Chime")
  const [look, setLook] = React.useState<Look>("auto")
  const [update, setUpdate] = React.useState<"available" | "downloading" | "done">("available")
  React.useEffect(() => {
    if (update !== "downloading") return
    const t = window.setTimeout(() => setUpdate("done"), 2200)
    return () => window.clearTimeout(t)
  }, [update])
  const cameFrom = React.useRef<Screen | null>(null)
  const soundsRow = React.useRef<HTMLElement>(null)
  const profileRow = React.useRef<HTMLElement>(null)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const scroller = React.useRef<HTMLDivElement>(null)

  const go = (next: Screen) => {
    setDir("in")
    setScreen(next)
  }
  const back = () => {
    cameFrom.current = screen
    setDir("back")
    setScreen("root")
  }
  // Move focus with the navigation: into the new screen's title, and back to the row that opened it.
  React.useEffect(() => {
    if (screen === "root") (cameFrom.current === "sounds" ? soundsRow : cameFrom.current === "account" ? profileRow : null)?.current?.focus({ preventScroll: true })
    else heading.current?.focus({ preventScroll: true })
    if (scroller.current && screen !== "root") scroller.current.scrollTop = 0
  }, [screen])

  const anim = dir === "in" ? "animate-slide-in-right" : "animate-slide-in-left"

  return (
    <DeviceFrame width={300} className={look === "dark" ? "dark" : look === "light" ? "light" : undefined}>
      {!signedIn ? (
        <div className="flex size-full animate-fade-in flex-col items-center justify-center gap-3 bg-muted/60 px-8 text-center text-foreground">
          <Avatar name="Ana Ruiz" size="xl" />
          <p className="text-lg font-semibold tracking-tight">Signed out</p>
          <p className="text-[13px] text-muted-foreground">Your settings stay on this phone. Sign in to sync them again.</p>
          <Button onPress={() => setSignedIn(true)} className="mt-2">Sign in as Ana</Button>
        </div>
      ) : (
        <>
        {/* Keeps the status bar readable over scrolled content. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-[15] h-9 bg-gradient-to-b from-muted via-muted/80 to-transparent" />
        <div ref={scroller} key={screen} className={\`size-full overflow-y-auto bg-muted/60 text-foreground \${anim}\`}>
          {screen === "root" ? (
            <>
              <h3 className="px-5 pb-1 pt-12 text-[28px] font-bold tracking-tight">Settings</h3>
              <GroupedList className="bg-transparent pt-3">
                <GroupedListSection aria-label="Account">
                  <GroupedListItem
                    ref={profileRow}
                    size="lg"
                    leading={<Avatar name="Ana Ruiz" size="lg" />}
                    title="Ana Ruiz"
                    subtitle="Northwind ID, plan, devices"
                    accessory="chevron"
                    onPress={() => go("account")}
                  />
                </GroupedListSection>

                <GroupedListSection header="Notifications" footer="Quiet hours silences alerts from 10 PM to 7 AM while the phone is locked.">
                  <GroupedListSwitch icon={<Bell />} iconTone="destructive" title="Show alerts" isSelected={allow} onChange={setAllow} />
                  <GroupedListItem ref={soundsRow} icon={<Volume2 />} iconTone="chart-4" title="Sounds" value={tone} accessory="chevron" onPress={() => go("sounds")} isDisabled={!allow} />
                  <GroupedListSwitch icon={<Smartphone />} iconTone="info" title="Badges" subtitle="Unread count on the app icon" isSelected={allow && badges} onChange={setBadges} isDisabled={!allow} />
                  <GroupedListSwitch icon={<Moon />} iconTone="primary" title="Quiet hours" isSelected={allow && quiet} onChange={setQuiet} isDisabled={!allow} />
                </GroupedListSection>

                <GroupedListSection header="Appearance" footer="Automatic follows your phone's light and dark schedule." selectionMode="single" value={look} onChange={(v) => setLook(v as Look)}>
                  <GroupedListOption value="light" icon={<Sun />} iconTone="warning" title="Light" />
                  <GroupedListOption value="dark" icon={<Moon />} iconTone="neutral" title="Dark" />
                  <GroupedListOption value="auto" icon={<SunMoon />} iconTone="info" title="Automatic" />
                </GroupedListSection>

                <GroupedListSection header="About">
                  <GroupedListItem
                    icon={<Info />}
                    iconTone="neutral"
                    title="Software update"
                    subtitle={update === "available" ? "Northwind 4.3 is ready" : update === "downloading" ? "Downloading 4.3…" : "Installs tonight while charging"}
                    badge={update === "available" ? 1 : undefined}
                    value={update === "done" ? "Ready" : undefined}
                    accessory={update === "available" ? "chevron" : "none"}
                    onPress={() => setUpdate((u) => (u === "available" ? "downloading" : u))}
                  />
                  <GroupedListItem icon={<Lock />} iconTone="success" title="Version" value="4.2.1" />
                </GroupedListSection>

                <GroupedListSection>
                  <ConfirmPopover
                    title="Sign out of Northwind?"
                    description="Notifications stop until you sign in again."
                    confirmLabel="Sign out"
                    onConfirm={() => setSignedIn(false)}
                  >
                    <GroupedListButton title="Sign out" tone="destructive" align="center" />
                  </ConfirmPopover>
                </GroupedListSection>
              </GroupedList>
            </>
          ) : screen === "sounds" ? (
            <>
              <NavBar title="Sounds" onBack={back} headingRef={heading} />
              <GroupedList>
                <GroupedListSection header="Alert tone" selectionMode="single" value={tone} onChange={setTone} footer="Plays for new messages and reminders.">
                  {TONES.map((t) => <GroupedListOption key={t} value={t} title={t} />)}
                </GroupedListSection>
                <GroupedListSection>
                  <GroupedListSwitch title="Vibrate with sound" isSelected={vibrate} onChange={setVibrate} />
                </GroupedListSection>
              </GroupedList>
            </>
          ) : (
            <>
              <NavBar title="Account" onBack={back} headingRef={heading} />
              <div className="flex flex-col items-center gap-1 pt-6">
                <Avatar name="Ana Ruiz" size="xl" />
                <p className="mt-2 text-lg font-semibold tracking-tight">Ana Ruiz</p>
                <p className="text-[13px] text-muted-foreground">ana.ruiz@northwind.io</p>
              </div>
              <GroupedList>
                <GroupedListSection header="Plan" footer="Renews on 14 January. Manage billing on the web.">
                  <GroupedListItem title="Northwind Team" badge={<Badge variant="success" size="sm">Active</Badge>} />
                  <GroupedListItem title="Seats" value="6 of 10" />
                </GroupedListSection>
                <GroupedListSection header="Devices">
                  <GroupedListItem icon={<Smartphone />} iconTone="info" title="This phone" subtitle="Seattle · active now" />
                  <GroupedListItem icon={<Smartphone />} iconTone="neutral" title="iPad Air" subtitle="Last seen yesterday" />
                </GroupedListSection>
              </GroupedList>
            </>
          )}
        </div>
        </>
      )}
    </DeviceFrame>
  )
}

const BOXES = [
  { id: "inbox", title: "Inbox", icon: <Inbox />, count: 12 },
  { id: "vip", title: "VIP", icon: <Star />, count: 3 },
  { id: "flagged", title: "Flagged", icon: <Flag />, count: 0 },
  { id: "sent", title: "Sent", icon: <Send />, count: 0 },
  { id: "archive", title: "Archive", icon: <Archive />, count: 0 },
  { id: "trash", title: "Trash", icon: <Trash2 />, count: 0 },
]

function MailPhone() {
  const [read, setRead] = React.useState<Record<string, boolean>>({})
  const [open, setOpen] = React.useState<{ id: string; note: string } | null>(null)
  return (
    <DeviceFrame width={300}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-[15] h-9 bg-gradient-to-b from-background via-background/80 to-transparent" />
      <div className="size-full overflow-y-auto bg-background text-foreground">
        <h3 className="px-4 pb-2 pt-12 text-[28px] font-bold tracking-tight">Mailboxes</h3>
        <GroupedList variant="plain">
          <GroupedListSection header="Northwind">
            {BOXES.map((b) => (
              <GroupedListItem
                key={b.id}
                icon={b.icon}
                iconTone={b.id === "trash" ? "destructive" : b.id === "flagged" ? "warning" : "info"}
                title={b.title}
                badge={b.count && !read[b.id] ? b.count : undefined}
                accessory="chevron"
                className={open?.id === b.id ? "bg-accent" : undefined}
                onPress={() => {
                  setRead((r) => ({ ...r, [b.id]: true }))
                  setOpen({ id: b.id, note: \`Opened \${b.title}: \${b.count && !read[b.id] ? \`\${b.count} unread marked as seen\` : "no unread mail"}.\` })
                }}
              />
            ))}
          </GroupedListSection>
          <GroupedListSection header="Personal" footer={<span aria-live="polite">{open?.note ?? "Updated just now · 2.1 GB used"}</span>}>
            <GroupedListItem
              icon={<Inbox />}
              iconTone="chart-2"
              title="Inbox"
              subtitle="ana@ruiz.family"
              value={read.personal ? undefined : "4"}
              accessory="chevron"
              className={open?.id === "personal" ? "bg-accent" : undefined}
              onPress={() => {
                setRead((r) => ({ ...r, personal: true }))
                setOpen({ id: "personal", note: "Opened Personal inbox." })
              }}
            />
          </GroupedListSection>
        </GroupedList>
      </div>
    </DeviceFrame>
  )
}

export default function Example() {
  return (
    <div className="@container w-full">
      <div className="mx-auto flex w-fit items-start gap-10">
        <SettingsPhone />
        <div className="hidden @[720px]:block">
          <MailPhone />
        </div>
      </div>
    </div>
  )
}
`;export{e as default};