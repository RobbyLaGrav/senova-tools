var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { ArrowLeft, ArrowRight, Building2, Link2, Mail, PartyPopper, Plus, Rocket, User, Users, X } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Stepper } from "@/components/ui/stepper"
import { TextField } from "@/components/ui/text-field"
import { Select, SelectItem } from "@/components/ui/select"
import { AvatarUpload } from "@/components/ui/avatar-upload"
import { RadioCards, RadioCard } from "@/components/ui/radio-cards"
import { FieldGroup, Label } from "@/components/ui/field"
import { Input } from "@/components/ui/text-field"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Onboarding: profile, workspace, invite",
  description: "Three-step onboarding wizard with a stepper: profile with avatar and role, workspace name, URL and team size, then teammate invites, ending in a launch screen.",
  category: "Auth",
  tags: ["onboarding", "wizard", "stepper", "setup", "invite", "workspace"],
  agent: "Show after first sign-in. Replace ROLES/TEAM_SIZES, persist each step on Continue, and send invites from the final step.",
  height: 820,
} satisfies Meta

const STEPS = [
  { title: "Profile", description: "About you", icon: <User /> },
  { title: "Workspace", description: "Your team's home", icon: <Building2 /> },
  { title: "Invite", description: "Bring your team", icon: <Users /> },
]
const ROLES = ["Engineering", "Design", "Product", "Marketing", "Operations", "Founder"]
const TEAM_SIZES = [
  { id: "solo", title: "Just me", description: "Personal projects" },
  { id: "small", title: "2–20", description: "Startup or small team" },
  { id: "large", title: "21+", description: "Growing company" },
]

export default function AuthOnboardingSteps() {
  const [step, setStep] = React.useState(0)
  const [name, setName] = React.useState("Amara Osei")
  const [workspace, setWorkspace] = React.useState("Tandem Studio")
  const [invites, setInvites] = React.useState(["kwame@tandem.so", "lena@tandem.so"])
  const [draft, setDraft] = React.useState("")
  const slug = workspace.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  const finished = step === 3

  const addInvite = () => {
    const v = draft.trim()
    if (/^\\S+@\\S+\\.\\S+$/.test(v) && !invites.includes(v)) setInvites([...invites, v])
    setDraft("")
  }

  return (
    <div className="min-h-[820px] bg-muted/30 px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <div className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold tracking-tight"><span className="flex -space-x-1.5"><span className="size-5 rounded-full bg-brand-from" /><span className="size-5 rounded-full bg-brand-to mix-blend-multiply dark:mix-blend-screen" /></span>Tandem</div>
          {!finished ? <span className="text-sm text-muted-foreground">Step {step + 1} of 3</span> : null}
        </div>
        <Stepper steps={STEPS} currentStep={step} onStepChange={setStep} size="sm" className="mb-10" />

        <div className="rounded-2xl border bg-card shadow-sm">
          {finished ? (
            <div className="flex animate-rise flex-col items-center px-6 py-14 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-from to-brand-to text-white shadow-lg"><PartyPopper className="size-7" /></span>
              <h1 className="mt-6 text-2xl font-semibold tracking-tight">{workspace} is ready</h1>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">We sent {invites.length} invite{invites.length === 1 ? "" : "s"}. Your workspace lives at tandem.so/{slug}.</p>
              <div className="mt-6 flex gap-2"><Button variant="outline" onPress={() => setStep(0)}>Edit setup</Button><Button><Rocket /> Open workspace</Button></div>
            </div>
          ) : (
            <Form onSubmit={(e) => { e.preventDefault(); setStep(step + 1) }}>
              <div key={step} className="animate-fade-in p-6 sm:p-8">
                {step === 0 ? (
                  <div className="grid gap-6">
                    <div><h1 className="text-xl font-semibold tracking-tight">Tell us about yourself</h1><p className="mt-1 text-sm text-muted-foreground">This is how teammates will see you.</p></div>
                    <div className="contents" onClickCapture={(e) => { const b = (e.target as HTMLElement).closest("button"); if (b && !/remove/i.test(b.textContent ?? "")) toast("Choose a photo", { description: "JPG, PNG or GIF, square works best." }) }}>
                      <AvatarUpload name={name || "You"} size="lg" onChange={(f) => { if (f) toast.success("Photo updated", { description: "Teammates will see it next to your name." }) }} />
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <TextField label="Full name" value={name} onChange={setName} isRequired />
                      <TextField label="Job title" placeholder="Senior Designer" />
                    </div>
                    <Select label="What do you do?" placeholder="Choose your role" defaultSelectedKey="Design">
                      {ROLES.map((r) => <SelectItem key={r} id={r}>{r}</SelectItem>)}
                    </Select>
                  </div>
                ) : step === 1 ? (
                  <div className="grid gap-6">
                    <div><h1 className="text-xl font-semibold tracking-tight">Create your workspace</h1><p className="mt-1 text-sm text-muted-foreground">A shared space for your projects, docs and people.</p></div>
                    <TextField label="Workspace name" value={workspace} onChange={setWorkspace} isRequired />
                    <div className="grid gap-1.5">
                      <Label>Workspace URL</Label>
                      <FieldGroup aria-label="Workspace URL">
                        <span className="flex h-full items-center border-r bg-muted/60 px-3 text-sm text-muted-foreground"><Link2 className="mr-1.5 size-3.5" />tandem.so/</span>
                        <Input aria-label="Slug" value={slug} readOnly className="px-3" />
                      </FieldGroup>
                    </div>
                    <RadioCards label="How big is your team?" defaultValue="small" columns={3}>
                      {TEAM_SIZES.map((t) => <RadioCard key={t.id} value={t.id} title={t.title} description={t.description} />)}
                    </RadioCards>
                  </div>
                ) : (
                  <div className="grid gap-6">
                    <div><h1 className="text-xl font-semibold tracking-tight">Invite your teammates</h1><p className="mt-1 text-sm text-muted-foreground">Tandem is better together. You can always do this later.</p></div>
                    <div className="flex gap-2">
                      <FieldGroup className="flex-1" aria-label="Invite by email">
                        <Mail className="ml-3 size-4 shrink-0 text-muted-foreground" />
                        <Input aria-label="Email address" placeholder="name@company.com" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addInvite() } }} className="px-2" />
                      </FieldGroup>
                      <Button variant="secondary" onPress={addInvite}><Plus /> Add</Button>
                    </div>
                    <ul className="divide-y rounded-xl border">
                      {invites.map((e) => (
                        <li key={e} className="flex items-center gap-3 px-4 py-3">
                          <Avatar name={e} size="sm" />
                          <span className="min-w-0 flex-1 truncate text-sm">{e}</span>
                          <Badge variant="outline" size="sm">Member</Badge>
                          <Button variant="ghost" size="icon-xs" aria-label={\`Remove \${e}\`} onPress={() => setInvites(invites.filter((x) => x !== e))}><X /></Button>
                        </li>
                      ))}
                      {invites.length === 0 ? <li className="px-4 py-6 text-center text-sm text-muted-foreground">No invites yet</li> : null}
                    </ul>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between gap-3 border-t px-6 py-4 sm:px-8">
                {step > 0 ? <Button variant="ghost" onPress={() => setStep(step - 1)}><ArrowLeft /> Back</Button> : <span />}
                <div className="flex gap-2">
                  {step === 2 ? <Button variant="ghost" onPress={() => { setInvites([]); setStep(3) }}>Skip</Button> : null}
                  <Button type="submit">{step === 2 ? "Send invites" : "Continue"} <ArrowRight /></Button>
                </div>
              </div>
            </Form>
          )}
        </div>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};