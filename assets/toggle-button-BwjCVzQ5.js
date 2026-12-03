var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Bell, BellOff, Bold, Bookmark, Italic, Mic, MicOff, Pin, Star, Underline } from "@/components/ui/icons"
import { ToggleButton } from "@/components/ui/toggle-button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Toggle Button",
  description: "A pressable on/off button with ghost, outline, soft and solid variants, announced as pressed to assistive tech.",
  category: "Actions",
  tags: ["toggle", "pressed", "switch", "bold", "mute", "favorite"],
  agent: "Use for a single on/off action that applies immediately (bold, mute, pin). For settings use Switch; for one-of-many use ToggleGroup. Props: isSelected/onChange (or defaultSelected), variant, size; icon-only needs aria-label.",
} satisfies Meta

export default function Example() {
  const [muted, setMuted] = useState(false)
  const [notify, setNotify] = useState(true)
  return (
    <div className="flex flex-col items-center gap-7">
      <div className="flex items-center gap-1 rounded-xl border bg-card p-1 shadow-xs">
        <ToggleButton size="icon-sm" aria-label="Bold" defaultSelected><Bold /></ToggleButton>
        <ToggleButton size="icon-sm" aria-label="Italic"><Italic /></ToggleButton>
        <ToggleButton size="icon-sm" aria-label="Underline"><Underline /></ToggleButton>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <ToggleButton variant="outline" defaultSelected><Pin /> Pinned</ToggleButton>
        <ToggleButton variant="soft"><Star /> Favorite</ToggleButton>
        <ToggleButton variant="solid" defaultSelected><Bookmark /> Saved</ToggleButton>
        <ToggleButton variant="outline" isDisabled><Star /> Disabled</ToggleButton>
      </div>
      <div className="flex items-center gap-3">
        <ToggleButton
          variant="outline"
          size="icon-lg"
          isSelected={muted}
          onChange={setMuted}
          aria-label="Mute microphone"
          className="rounded-full data-[selected]:border-destructive/30 data-[selected]:bg-destructive/10 data-[selected]:text-destructive"
        >
          {muted ? <MicOff /> : <Mic />}
        </ToggleButton>
        <ToggleButton variant="soft" isSelected={notify} onChange={setNotify}>
          {notify ? <Bell /> : <BellOff />} {notify ? "Notifications on" : "Notifications off"}
        </ToggleButton>
      </div>
    </div>
  )
}
`;export{e as default};