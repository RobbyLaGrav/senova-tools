// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Check, Globe, MapPin } from "@/components/ui/icons"
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/ui/brand-icons"
import { Form, FormSection, FormGrid } from "@/components/ui/form"
import { TextField } from "@/components/ui/text-field"
import { InputGroup, InputAddon } from "@/components/ui/input-group"
import { AvatarUpload } from "@/components/ui/avatar-upload"
import { Select, SelectItem } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Settings: public profile",
  description: "Profile settings page with a cover and live identity card, avatar upload, name, handle, bio with character count, location and social links, and a sticky save bar that appears when something changes.",
  category: "Settings",
  tags: ["settings", "profile", "account", "avatar", "bio", "form"],
  agent: "Use at /settings/profile. Replace INITIAL with the user record and handle onSubmit with your API. The save bar appears only when the form is dirty; Discard restores INITIAL.",
  height: 920,
} satisfies Meta

const INITIAL = {
  name: "Ruth Okafor",
  handle: "ruth",
  title: "Design lead",
  bio: "Designing calm software at Fieldnote. Previously at Linear and IDEO. I write about design systems and type.",
  location: "Lisbon, Portugal",
  website: "ruthokafor.design",
  x: "ruthdesigns",
  github: "rokafor",
  linkedin: "ruth-okafor",
  pronouns: "she/her",
}

export default function SettingsProfile() {
  const [v, setV] = React.useState(INITIAL)
  const [hireable, setHireable] = React.useState(true)
  const [saved, setSaved] = React.useState(false)
  const dirty = JSON.stringify(v) !== JSON.stringify(INITIAL) && !saved
  const set = (k: keyof typeof INITIAL) => (val: string) => { setSaved(false); setV((s) => ({ ...s, [k]: val })) }

  return (
    <div className="min-h-svh bg-background">
      <div className="h-36 bg-gradient-to-r from-brand-from/80 via-brand-to/70 to-brand-to/40 sm:h-44" />
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <div className="-mt-14 flex flex-col gap-4 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-4">
            <span className="flex size-24 items-center justify-center rounded-2xl border-4 border-background bg-muted text-2xl font-semibold text-muted-foreground shadow-md sm:size-28">
              {v.name.split(" ").map((p) => p[0]).join("").slice(0, 2)}
            </span>
            <div className="pb-1">
              <h1 className="text-2xl font-semibold tracking-tight">{v.name || "Your name"}</h1>
              <p className="text-sm text-muted-foreground">@{v.handle} · {v.title}</p>
            </div>
          </div>
          <div className="flex gap-2 pb-1">
            <Badge variant="outline" size="lg"><MapPin /> {v.location}</Badge>
          </div>
        </div>

        <Form
          className="mt-10 flex flex-col gap-8 pb-28"
          onSubmit={(e) => {
            e.preventDefault()
            setSaved(true)
          }}
        >
          <FormSection title="Photo" description="Shown on your profile, comments and mentions.">
            <AvatarUpload name={v.name} size="lg" shape="square" onChange={(f) => toast.success(f ? "Profile photo updated" : "Profile photo removed")} />
          </FormSection>
          <FormSection title="Basics" description="Your name and handle are visible to everyone in your workspaces.">
            <FormGrid>
              <TextField label="Full name" value={v.name} onChange={set("name")} isRequired />
              <InputGroup label="Username" value={v.handle} onChange={set("handle")} leading={<InputAddon variant="text">fieldnote.app/</InputAddon>} description={v.handle.length >= 3 ? "Available" : "At least 3 characters"} />
              <TextField label="Job title" value={v.title} onChange={set("title")} />
              <Select label="Pronouns" selectedKey={v.pronouns} onSelectionChange={(k) => set("pronouns")(String(k))}>
                <SelectItem id="she/her">she/her</SelectItem>
                <SelectItem id="he/him">he/him</SelectItem>
                <SelectItem id="they/them">they/them</SelectItem>
                <SelectItem id="none">Prefer not to say</SelectItem>
              </Select>
            </FormGrid>
            <TextField label="Bio" multiline rows={3} value={v.bio} onChange={(s) => set("bio")(s.slice(0, 200))} description={`${v.bio.length}/200 characters. Markdown links are supported.`} />
          </FormSection>
          <FormSection title="Location & links" description="Help people find your work. Links open in a new tab.">
            <FormGrid>
              <InputGroup label="Location" value={v.location} onChange={set("location")} leading={<InputAddon><MapPin /></InputAddon>} />
              <InputGroup label="Website" value={v.website} onChange={set("website")} leading={<InputAddon variant="text">https://</InputAddon>} />
              <InputGroup label="X" value={v.x} onChange={set("x")} leading={<InputAddon><XIcon /></InputAddon>} />
              <InputGroup label="GitHub" value={v.github} onChange={set("github")} leading={<InputAddon><GitHubIcon /></InputAddon>} />
              <InputGroup label="LinkedIn" value={v.linkedin} onChange={set("linkedin")} leading={<InputAddon><LinkedInIcon /></InputAddon>} className="sm:col-span-2" />
            </FormGrid>
          </FormSection>
          <FormSection title="Visibility" description="Control what appears on your public profile page.">
            <div className="divide-y rounded-xl border">
              <div className="p-4"><Switch labelPosition="start" isSelected={hireable} onChange={setHireable} description="Adds a badge to your profile and lets people message you about work.">Open to opportunities</Switch></div>
              <div className="p-4"><Switch labelPosition="start" defaultSelected description="Search engines can index fieldnote.app/ruth.">Public profile</Switch></div>
            </div>
          </FormSection>

          <div className={`fixed inset-x-0 bottom-[max(1rem,calc(env(safe-area-inset-bottom)+0.5rem))] z-30 mx-auto w-[calc(100%-2rem)] max-w-xl transition-[translate,opacity,visibility] duration-300 ease-out-expo ${dirty || saved ? "visible translate-y-0 opacity-100" : "pointer-events-none invisible translate-y-6 opacity-0"}`}>
            <div className="flex items-center justify-between gap-3 rounded-2xl border bg-popover/95 p-2 pl-4 shadow-xl backdrop-blur">
              <span className="flex items-center gap-2 text-sm">
                {saved ? <><Check className="size-4 text-success" /> Profile saved</> : <><Globe className="size-4 text-muted-foreground" /> Unsaved changes</>}
              </span>
              {saved ? null : (
                <span className="flex gap-2">
                  <Button variant="ghost" size="sm" onPress={() => setV(INITIAL)}>Discard</Button>
                  <Button type="submit" size="sm">Save changes</Button>
                </span>
              )}
            </div>
          </div>
        </Form>
      </div>
      <Toaster />
    </div>
  )
}
