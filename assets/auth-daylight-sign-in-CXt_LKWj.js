var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { ArrowLeft, ArrowRight, CalendarDays, Check, CornerDownLeft, Inbox, Mail, Pencil, Receipt, Reply, RotateCcw } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { TextField } from "@/components/ui/text-field"
import { PasswordField } from "@/components/ui/password-field"
import { OtpField } from "@/components/ui/otp-field"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { CheckboxCard, CheckboxCards } from "@/components/ui/checkbox-cards"
import type { FieldChange } from "@/components/ui/change-preview"
import {
  SuggestionActions, SuggestionBody, SuggestionCard, SuggestionChanges, SuggestionContent, SuggestionEvidence, SuggestionEvidenceItem,
  SuggestionFooter, SuggestionHeader, SuggestionTitle,
} from "@/components/ui/suggestion-card"
import { Toaster, toast } from "@/components/ui/toast"
import { daylightPhoto } from "@/components/blocks/template-daylight-crm"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Auth: Daylight sign-in and first run",
  description: "A photo-led split-screen sign-in in the Daylight theme that carries on into first-run setup: email with a sign-in link or password, a 6-digit code with resend countdown, workspace name and team size, what the assistant should help with, and a summary before opening the app. Back, forward and Enter work throughout.",
  category: "Auth",
  tags: ["auth", "sign in", "login", "onboarding", "first run", "magic link", "otp", "verification", "split", "photography", "daylight"],
  agent: "Use as the /login route plus first-run onboarding. Set data-theme=\\"daylight\\" on the root (done here). Photo is /photos/daylight/halcyon.jpg (CC BY-SA, keep PHOTO_CREDIT visible). Replace the setTimeout calls in signIn/sendCode/verify/finish with your auth API; CODES stands in for the server's one-time codes. HELP_OPTIONS and TEAM_SIZES are the onboarding choices; the workspace suggestion only appears for emails at INVITE.domain. State lives in one \`draft\` object, so persisting it (URL or storage) is one line.",
  height: 860,
} satisfies Meta

/* ---------------------------------------------------------------- data */

const PHOTO = "halcyon"
/** From public/photos/daylight/credits.json. The licence requires the credit to stay visible. */
const PHOTO_CREDIT = { title: "Alte Brennerei Löhning, Dülmen", artist: "Dietmar Rabich", license: "CC BY-SA 4.0", source: "Wikimedia Commons" }

const TEAM_SIZES = ["Just me", "2–10", "11–50", "51+"] as const
type TeamSize = (typeof TEAM_SIZES)[number]

const HELP_OPTIONS = [
  { id: "followups", title: "Follow-ups", description: "Drafts the nudge when a quote or walkthrough goes quiet for 3 days.", icon: Reply },
  { id: "triage", title: "Inbox triage", description: "Sorts new requests into quotes, complaints and schedule changes.", icon: Inbox },
  { id: "scheduling", title: "Scheduling", description: "Spots clashes between site visits and books crews around them.", icon: CalendarDays },
  { id: "invoices", title: "Invoices", description: "Flags overdue invoices and prepares reminders for you to send.", icon: Receipt },
] as const

/** An existing workspace people with this email domain can join. Drives the assistant's one suggestion. */
const INVITE = { domain: "northwind.co", workspace: "Northwind Austin", size: "11–50" as TeamSize, invitedBy: "Maya Chen", invitedOn: "Nov 12", members: ["Maya Chen", "Jonah Okafor", "Priya Raman"] }

/** Stand-ins for the codes your server emails. Resend issues the next one. */
const CODES = ["418602", "739154", "260871"]
const RESEND_SECONDS = 30

type Screen = "signin" | "verify" | "workspace" | "assistant" | "finish"
const ORDER: Screen[] = ["signin", "verify", "workspace", "assistant", "finish"]
const STEPS = [
  { label: "Sign in", screens: ["signin"] },
  { label: "Verify", screens: ["verify"] },
  { label: "Set up", screens: ["workspace", "assistant"] },
  { label: "Finish", screens: ["finish"] },
] as const satisfies readonly { label: string; screens: readonly Screen[] }[]

type Method = "link" | "password" | "google"
type Draft = { email: string; method: Method | null; password: string; workspace: string; size: TeamSize; help: string[] }
const EMPTY: Draft = { email: "", method: null, password: "", workspace: "", size: "2–10", help: ["followups", "scheduling"] }

const EMAIL_RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/
const domainOf = (email: string) => email.split("@")[1]?.toLowerCase() ?? ""
const andList = (xs: string[]) => (xs.length > 1 ? \`\${xs.slice(0, -1).join(", ")} and \${xs.at(-1)}\` : xs[0] ?? "")
const spaced = (code: string) => \`\${code.slice(0, 3)} \${code.slice(3)}\`

/* ---------------------------------------------------------------- parts */

function Photo({ name, className, alt = "" }: { name: string; className?: string; alt?: string }) {
  const [ok, setOk] = React.useState(true)
  if (!ok) return <span aria-hidden className={cn("block bg-muted", className)} />
  return <img src={daylightPhoto(name)} alt={alt} draggable={false} onError={() => setOk(false)} className={cn("bg-muted object-cover", className)} />
}

function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]", className)}>
      <span className="grid size-7 place-items-center rounded-lg bg-background text-[13px] font-semibold text-foreground">N</span>
      Northwind
    </span>
  )
}

/** A quiet, clickable step indicator: hairline segments with labels. Reached steps can be revisited. */
function StepIndicator({ current, reached, onGo }: { current: number; reached: number; onGo: (step: number) => void }) {
  return (
    <ol aria-label="Sign-in progress" className="grid w-full grid-cols-4 gap-2">
      {STEPS.map((s, i) => {
        const state = i < current ? "done" : i === current ? "current" : "upcoming"
        const canGo = i !== current && i <= reached
        const body = (
          <>
            <span className={cn("block h-[3px] w-full rounded-full transition-colors duration-300", state === "upcoming" ? "bg-border" : state === "done" ? "bg-foreground/70" : "bg-foreground")} />
            <span className={cn("mt-2 flex items-center gap-1 text-[12px] font-medium", state === "upcoming" ? "text-muted-foreground" : "text-foreground")}>
              {state === "done" ? <Check aria-hidden className="size-3 text-success" strokeWidth={3} /> : <span className="tabular-nums text-muted-foreground">{i + 1}</span>}
              <span className="truncate">{s.label}</span>
            </span>
            <span className="sr-only">{state === "done" ? " (done)" : state === "upcoming" ? " (not started)" : " (current)"}</span>
          </>
        )
        return (
          <li key={s.label} aria-current={state === "current" ? "step" : undefined} className="min-w-0">
            {canGo ? (
              <AriaButton onPress={() => onGo(i)} className="block w-full rounded-md text-left outline-none data-[hovered]:opacity-80 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">{body}</AriaButton>
            ) : (
              <div className="w-full">{body}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

/** The neutral "Continue with Google" button: a plain initial, not the brand logo. */
function GoogleInitial() {
  return <span aria-hidden className="grid size-5 place-items-center rounded-full border bg-background text-[11px] font-semibold text-foreground">G</span>
}

function Divider({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />{children}<span className="h-px flex-1 bg-border" /></div>
}

/* ---------------------------------------------------------------- block */

export default function AuthDaylightSignIn() {
  const [screen, setScreen] = React.useState<Screen>("signin")
  const [reachedIdx, setReachedIdx] = React.useState(0)
  const [draft, setDraft] = React.useState<Draft>(EMPTY)
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }))

  // Sign in
  const [emailStage, setEmailStage] = React.useState<"enter" | "method">("enter")
  const [usePassword, setUsePassword] = React.useState(false)
  const [emailError, setEmailError] = React.useState<string | null>(null)
  const [passwordError, setPasswordError] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState<null | "email" | "link" | "password" | "google" | "code" | "finish">(null)

  // Verify
  const [codeIdx, setCodeIdx] = React.useState(0)
  const [code, setCode] = React.useState("")
  const [codeError, setCodeError] = React.useState<string | null>(null)
  const [seconds, setSeconds] = React.useState(RESEND_SECONDS)
  const [verified, setVerified] = React.useState(false)

  // Set up
  const [workspaceError, setWorkspaceError] = React.useState<string | null>(null)
  const [helpError, setHelpError] = React.useState<string | null>(null)
  const [joined, setJoined] = React.useState(false)
  const [opened, setOpened] = React.useState(false)

  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const formRef = React.useRef<HTMLFormElement>(null)
  const mounted = React.useRef(false)
  const timers = React.useRef<number[]>([])
  React.useEffect(() => () => { for (const t of timers.current) window.clearTimeout(t) }, [])
  const later = (fn: () => void, ms = 650) => { timers.current.push(window.setTimeout(fn, ms)) }

  // Move focus to each step's heading (not on first render, so the page doesn't jump).
  React.useEffect(() => {
    if (!mounted.current) { mounted.current = true; return }
    headingRef.current?.focus({ preventScroll: true })
  }, [screen, emailStage, opened])

  // Resend countdown while the code screen is open.
  React.useEffect(() => {
    if (screen !== "verify" || seconds <= 0) return
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => window.clearTimeout(t)
  }, [screen, seconds])

  const idx = ORDER.indexOf(screen)
  const stepIdx = STEPS.findIndex((s) => (s.screens as readonly Screen[]).includes(screen))
  const reachedStep = STEPS.findIndex((s) => (s.screens as readonly Screen[]).includes(ORDER[reachedIdx]!))
  const go = (next: Screen) => {
    const n = ORDER.indexOf(next)
    setReachedIdx((r) => Math.max(r, n))
    setScreen(next)
  }
  const back = () => {
    if (screen === "signin" && emailStage === "method") { setEmailStage("enter"); setUsePassword(false); setPasswordError(null); return }
    if (screen === "workspace" && draft.method === "google") { setScreen("signin"); return }
    if (idx > 0) setScreen(ORDER[idx - 1]!)
  }
  const canBack = !(screen === "signin" && emailStage === "enter") && !opened
  const canForward = idx < reachedIdx && !(screen === "signin" && emailStage === "enter" && !draft.email) && !opened
  const forward = () => {
    if (screen === "signin" && draft.method === "google") return go("workspace")
    if (screen === "verify" && !verified) return
    go(ORDER[idx + 1]!)
  }
  const goStep = (i: number) => {
    const target = STEPS[i]!.screens[0] as Screen
    if (target === "verify" && draft.method === "google") return
    setScreen(target)
  }

  /* ----- actions ----- */
  const submitEmail = () => {
    const e = draft.email.trim()
    if (!e) return setEmailError("Enter your work email to continue.")
    if (!EMAIL_RE.test(e)) return setEmailError("That doesn't look like an email address. Check for a typo.")
    setEmailError(null)
    setPending("email")
    later(() => { setPending(null); setEmailStage("method") }, 450)
  }
  const sendLink = () => {
    setPending("link")
    later(() => {
      setPending(null)
      set("method", "link")
      setCode(""); setCodeError(null); setSeconds(RESEND_SECONDS)
      go("verify")
    })
  }
  const signInWithPassword = () => {
    if (!draft.password) return setPasswordError("Enter your password, or email yourself a sign-in link instead.")
    if (draft.password.length < 8) return setPasswordError("That password doesn't match this account. Passwords here are at least 8 characters.")
    setPasswordError(null)
    setPending("password")
    later(() => {
      setPending(null)
      set("method", "password")
      setCode(""); setCodeError(null); setSeconds(RESEND_SECONDS)
      go("verify")
    })
  }
  const google = () => {
    setPending("google")
    later(() => {
      setPending(null)
      setDraft((d) => ({ ...d, method: "google", email: d.email && EMAIL_RE.test(d.email) ? d.email : \`dana@\${INVITE.domain}\` }))
      setVerified(true)
      setReachedIdx((r) => Math.max(r, ORDER.indexOf("workspace")))
      setScreen("workspace")
      toast.success("Signed in with Google", { description: "Your email is already verified, so there's no code to enter." })
    }, 800)
  }
  const verify = (value = code) => {
    if (value.length < 6) return setCodeError("Enter all 6 digits from the email.")
    setPending("code")
    later(() => {
      setPending(null)
      if (value !== CODES[codeIdx]) { setCode(""); setCodeError(\`\${spaced(value)} doesn't match the latest email. Codes expire after 10 minutes.\`); return }
      setCodeError(null)
      setVerified(true)
      go("workspace")
    }, 500)
  }
  const resend = () => {
    const next = (codeIdx + 1) % CODES.length
    setCodeIdx(next); setCode(""); setCodeError(null); setSeconds(RESEND_SECONDS)
    toast("New code sent", { description: \`Check \${draft.email}. The previous code no longer works.\` })
  }
  const differentEmail = () => {
    setScreen("signin"); setEmailStage("enter"); setUsePassword(false)
    setDraft((d) => ({ ...d, method: null, password: "" }))
    setVerified(false); setCode(""); setCodeError(null); setReachedIdx(0)
  }
  const submitWorkspace = () => {
    if (!draft.workspace.trim()) return setWorkspaceError("Name your workspace. You can change it later in Settings.")
    if (draft.workspace.trim().length < 2) return setWorkspaceError("Use at least 2 characters.")
    setWorkspaceError(null)
    go("assistant")
  }
  const submitHelp = () => {
    if (!draft.help.length) return setHelpError("Pick at least one so the assistant knows where to start.")
    setHelpError(null)
    go("finish")
  }
  const finish = () => {
    setPending("finish")
    later(() => { setPending(null); setOpened(true) }, 700)
  }
  const restart = () => {
    setDraft(EMPTY); setScreen("signin"); setEmailStage("enter"); setUsePassword(false); setReachedIdx(0)
    setVerified(false); setCode(""); setCodeIdx(0); setJoined(false); setOpened(false)
    setEmailError(null); setPasswordError(null); setCodeError(null); setWorkspaceError(null); setHelpError(null)
  }

  /** Enter submits the current step, also from segmented controls and checkbox cards. */
  const onFormKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== "Enter" || e.defaultPrevented) return
    const t = e.target as HTMLElement
    if (t.tagName === "BUTTON" || t.tagName === "TEXTAREA" || t.tagName === "INPUT" && (t as HTMLInputElement).type !== "radio" && (t as HTMLInputElement).type !== "checkbox") return
    e.preventDefault()
    e.currentTarget.requestSubmit()
  }
  const formProps = (onSubmit: () => void) => ({
    noValidate: true,
    onKeyDown: onFormKeyDown,
    onSubmit: (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      onSubmit()
      // If the step didn't validate, put focus on the first field with an error.
      const form = e.currentTarget
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[data-invalid] input, input[aria-invalid="true"]')?.focus({ preventScroll: true }))
    },
  })

  const inviteMatch = domainOf(draft.email) === INVITE.domain
  const helpTitles = HELP_OPTIONS.filter((o) => draft.help.includes(o.id)).map((o) => o.title)
  const heading = "font-display text-[30px] leading-[1.1] tracking-[-0.01em] outline-none sm:text-[34px]"

  const joinChanges: FieldChange[] = [
    { field: "Workspace", from: draft.workspace.trim() || "New workspace", to: INVITE.workspace, tone: "positive" },
    { field: "Team size", from: draft.size, to: INVITE.size },
    { field: "Teammates", to: \`\${INVITE.members.length} people already there\` },
  ]

  return (
    <div data-theme="daylight" className="flex min-h-svh flex-col bg-background text-foreground lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      {/* Photo: a short banner on phones, a full-height panel on desktop. */}
      <aside aria-label="Northwind" className="relative h-44 shrink-0 overflow-hidden bg-muted sm:h-52 lg:sticky lg:top-0 lg:h-svh">
        <Photo name={PHOTO} alt="A bright, empty attic room with oak floors, a wooden bench and three tall glass doors" className="absolute inset-0 size-full" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/25" />
        <div className="relative flex h-full flex-col justify-between p-4 text-white sm:p-6 lg:p-10">
          <Wordmark />
          <div>
            <p className="hidden max-w-[460px] font-display text-[22px] leading-[1.15] tracking-[-0.01em] sm:block lg:text-[30px] xl:text-[36px]">
              Every room ready before the first person walks in.
            </p>
            <p className="mt-0 text-[11px] leading-snug text-white/75 sm:mt-2 lg:mt-5">
              Photo: <span className="hidden sm:inline">{PHOTO_CREDIT.title} by </span>{PHOTO_CREDIT.artist}, {PHOTO_CREDIT.license}, via {PHOTO_CREDIT.source}
            </p>
          </div>
        </div>
      </aside>

      {/* Form side */}
      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 shrink-0 items-center gap-2 px-4 sm:px-8">
          <Button variant="ghost" size="sm" className="-ml-2" isDisabled={!canBack} onPress={back}><ArrowLeft /> Back</Button>
          <Button variant="ghost" size="sm" className={cn(!canForward && "invisible")} isDisabled={!canForward} onPress={forward} aria-label="Forward">Forward <ArrowRight /></Button>
          <span className="ml-auto text-[13px] text-muted-foreground">
            {stepIdx === 0 ? <>New here? <AriaButton onPress={() => toast("Create an account", { description: "Enter your work email and we'll set up a workspace with you." })} className="font-medium text-foreground underline-offset-4 outline-none data-[hovered]:underline data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring rounded-sm">Create one</AriaButton></>
              : draft.email ? <span className="hidden truncate sm:inline">{draft.email}</span> : null}
          </span>
        </div>

        <div className="flex flex-1 flex-col px-4 pb-10 pt-2 sm:px-8 lg:justify-center lg:pb-10">
          <div className="mx-auto w-full max-w-[420px]">
            <StepIndicator current={opened ? STEPS.length : stepIdx} reached={opened ? -1 : reachedStep} onGo={goStep} />

            <div key={\`\${screen}-\${emailStage}-\${opened}\`} className="mt-7 animate-fade-in">
              {/* 1 · Sign in */}
              {screen === "signin" ? (
                <>
                  <h1 ref={headingRef} tabIndex={-1} className={heading}>{emailStage === "enter" ? "Welcome back." : "How would you like to sign in?"}</h1>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/70">
                    {emailStage === "enter" ? "Sign in to Northwind to see today's jobs, quotes and follow-ups." : "A link by email is quickest. No password to remember."}
                  </p>

                  {emailStage === "enter" ? (
                    <>
                      <Button variant="outline" size="lg" className="mt-7 w-full" isPending={pending === "google"} onPress={google}><GoogleInitial /> Continue with Google</Button>
                      <div className="my-6"><Divider>or use your email</Divider></div>
                      <form {...formProps(submitEmail)} className="grid gap-4">
                        <TextField
                          label="Work email" type="email" name="email" autoComplete="email" placeholder={\`dana@\${INVITE.domain}\`} autoFocus={false}
                          value={draft.email} onChange={(v) => { set("email", v); if (emailError) setEmailError(null) }}
                          isInvalid={!!emailError} errorMessage={emailError ?? undefined}
                        />
                        <Button type="submit" size="lg" className="w-full" isPending={pending === "email"}>Continue <CornerDownLeft className="size-3.5 opacity-60" /></Button>
                      </form>
                      <p className="mt-6 text-xs leading-relaxed text-muted-foreground">By continuing you agree to Northwind's Terms and Privacy Policy. We only use your email to sign you in.</p>
                    </>
                  ) : (
                    <div className="mt-7 grid gap-4">
                      <div className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5">
                        <Avatar name={draft.email} size="xs" />
                        <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium">{draft.email}</span>
                        <Button variant="ghost" size="xs" onPress={() => { setEmailStage("enter"); setUsePassword(false) }}><Pencil /> Change</Button>
                      </div>
                      {!usePassword ? (
                        <form {...formProps(sendLink)} className="grid gap-3">
                          <Button type="submit" size="lg" className="w-full" isPending={pending === "link"}><Mail /> Email me a sign-in link</Button>
                          <p className="text-center text-xs text-muted-foreground">We'll send a link and a 6-digit code. Both expire in 10 minutes.</p>
                          <Divider>or</Divider>
                          <Button variant="outline" size="lg" className="w-full" onPress={() => setUsePassword(true)}>Use a password instead</Button>
                        </form>
                      ) : (
                        <form {...formProps(signInWithPassword)} className="grid gap-4">
                          <PasswordField
                            label="Password" name="password" autoFocus
                            value={draft.password} onChange={(v) => { set("password", v); if (passwordError) setPasswordError(null) }}
                            isInvalid={!!passwordError} errorMessage={passwordError ?? undefined}
                          />
                          <div className="-mt-2 flex justify-end">
                            <AriaButton onPress={() => toast("Reset link sent", { description: \`Check \${draft.email} for a link to choose a new password.\` })} className="rounded-sm text-[12.5px] font-medium text-muted-foreground outline-none data-[hovered]:text-foreground data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">Forgot password?</AriaButton>
                          </div>
                          <Button type="submit" size="lg" className="w-full" isPending={pending === "password"}>Sign in <CornerDownLeft className="size-3.5 opacity-60" /></Button>
                          <Button variant="ghost" size="sm" className="justify-self-center" onPress={() => { setUsePassword(false); setPasswordError(null) }}><Mail /> Email me a sign-in link instead</Button>
                        </form>
                      )}
                    </div>
                  )}
                </>
              ) : null}

              {/* 2 · Check your inbox */}
              {screen === "verify" ? (
                <>
                  <h1 ref={headingRef} tabIndex={-1} className={heading}>Check your inbox.</h1>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/70">
                    {draft.method === "password" ? <>New device, so we sent a 6-digit code to <b className="font-semibold text-foreground">{draft.email}</b>.</> : <>We sent a sign-in link and a 6-digit code to <b className="font-semibold text-foreground">{draft.email}</b>. Use whichever is easier.</>}
                  </p>
                  {verified ? (
                    <div className="mt-7 flex items-center gap-2 rounded-xl border bg-card px-3 py-3 text-[13.5px]">
                      <span className="grid size-5 place-items-center rounded-full bg-success text-success-foreground"><Check className="size-3" strokeWidth={3} /></span>
                      Email verified. <Button variant="link" size="sm" className="ml-auto" onPress={() => go("workspace")}>Continue setup</Button>
                    </div>
                  ) : (
                    <>
                      <form {...formProps(() => verify())} className="mt-7 grid gap-4">
                        <OtpField
                          label="6-digit code" size="lg" autoFocus value={code}
                          onChange={(v) => { setCode(v); if (codeError) setCodeError(null) }}
                          onComplete={(v) => verify(v)}
                          isInvalid={!!codeError} errorMessage={codeError ?? undefined}
                        />
                        <Button type="submit" size="lg" className="w-full" isPending={pending === "code"}>Verify and continue <CornerDownLeft className="size-3.5 opacity-60" /></Button>
                      </form>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[13px]">
                        {seconds > 0 ? (
                          <span className="text-muted-foreground" aria-live="polite">Resend code in <span className="tabular-nums text-foreground">0:{String(seconds).padStart(2, "0")}</span></span>
                        ) : (
                          <Button variant="ghost" size="sm" className="-ml-3" onPress={resend}><RotateCcw /> Resend code</Button>
                        )}
                        <Button variant="ghost" size="sm" className="-mr-3" onPress={differentEmail}>Use a different email</Button>
                      </div>

                      {/* What just landed in the inbox (stands in for the real email). */}
                      <figure aria-label="Latest email" className="mt-8 overflow-hidden rounded-2xl border bg-card text-[13px] shadow-xs">
                        <figcaption className="flex items-center gap-2 border-b px-4 py-2.5 text-xs text-muted-foreground">
                          <Inbox className="size-3.5" /> In your inbox <span className="ml-auto tabular-nums">just now</span>
                        </figcaption>
                        <div className="px-4 py-3.5">
                          <div className="flex items-baseline gap-2"><span className="font-semibold">Northwind</span><span className="truncate text-xs text-muted-foreground">no-reply@{INVITE.domain}</span></div>
                          <p className="mt-0.5 font-medium">Your sign-in code is {spaced(CODES[codeIdx]!)}</p>
                          <p className="mt-1 leading-relaxed text-foreground/70">Enter it on the sign-in page{draft.method === "link" ? ", or use the button below on this device" : ""}. It expires in 10 minutes. Didn't ask for it? You can ignore this email.</p>
                          {draft.method === "link" ? (
                            <Button size="sm" variant="outline" className="mt-3" onPress={() => { setVerified(true); toast.success("Signed in from the email link"); go("workspace") }}>Sign in to Northwind</Button>
                          ) : null}
                        </div>
                      </figure>
                    </>
                  )}
                </>
              ) : null}

              {/* 3a · Workspace */}
              {screen === "workspace" ? (
                <>
                  <h1 ref={headingRef} tabIndex={-1} className={heading}>Set up your workspace.</h1>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/70">This is where your team's jobs, accounts and invoices live.</p>

                  {inviteMatch && !joined ? (
                    <SuggestionCard
                      className="mt-6"
                      aria-label="Suggested workspace"
                      onAccept={() => {
                        const before = { workspace: draft.workspace, size: draft.size }
                        setDraft((d) => ({ ...d, workspace: INVITE.workspace, size: INVITE.size }))
                        setWorkspaceError(null)
                        setJoined(true)
                        // The card unmounts on accept: keep focus in the form instead of dropping it to the page.
                        requestAnimationFrame(() => formRef.current?.querySelector("input")?.focus({ preventScroll: true }))
                        return () => { setDraft((d) => ({ ...d, ...before })); setJoined(false) }
                      }}
                      acceptedMessage={\`Joining \${INVITE.workspace}\`}
                      acceptedDescription={\`\${INVITE.members.join(", ")} will see you in the team list.\`}
                    >
                      <SuggestionContent>
                        <SuggestionHeader noticedAt="09:41" />
                        <SuggestionTitle>Your team already has a workspace</SuggestionTitle>
                        <SuggestionBody>{INVITE.workspace} lets anyone with an @{INVITE.domain} email join. Join it instead of starting a new one?</SuggestionBody>
                        <SuggestionEvidence>
                          <SuggestionEvidenceItem kind="quote" cite={\`\${INVITE.invitedBy}, workspace settings · \${INVITE.invitedOn}\`}>Anyone at {INVITE.domain} can join without an invite.</SuggestionEvidenceItem>
                          <li className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
                            <span className="flex gap-1">{INVITE.members.map((m) => <Avatar key={m} name={m} size="xs" />)}</span>
                            {INVITE.members.slice(0, 2).join(", ")} and 1 more
                          </li>
                        </SuggestionEvidence>
                      </SuggestionContent>
                      <SuggestionFooter>
                        <SuggestionChanges changes={joinChanges} />
                        <SuggestionActions acceptLabel="Join workspace" />
                      </SuggestionFooter>
                    </SuggestionCard>
                  ) : null}

                  <form ref={formRef} {...formProps(submitWorkspace)} className="mt-6 grid gap-6">
                    <TextField
                      label="Workspace name" name="workspace" placeholder="Northwind Austin"
                      description={joined ? \`You're joining an existing workspace with \${INVITE.members.length} teammates.\` : "Usually your company or team name."}
                      value={draft.workspace} onChange={(v) => { set("workspace", v); if (joined) setJoined(false); if (workspaceError) setWorkspaceError(null) }}
                      isInvalid={!!workspaceError} errorMessage={workspaceError ?? undefined}
                    />
                    <div className="grid gap-2">
                      <span id="dl-team-size" className="text-sm font-medium leading-none">Team size</span>
                      <SegmentedControl aria-labelledby="dl-team-size" fullWidth value={draft.size} onChange={(v) => set("size", v as TeamSize)}>
                        {TEAM_SIZES.map((s) => <SegmentedControlItem key={s} value={s}>{s}</SegmentedControlItem>)}
                      </SegmentedControl>
                      <span className="text-xs text-muted-foreground">{draft.size === "Just me" ? "We'll skip team invites for now." : "You can invite people after setup."}</span>
                    </div>
                    <Button type="submit" size="lg" className="w-full">Continue <CornerDownLeft className="size-3.5 opacity-60" /></Button>
                  </form>
                </>
              ) : null}

              {/* 3b · Assistant */}
              {screen === "assistant" ? (
                <>
                  <h1 ref={headingRef} tabIndex={-1} className={heading}>What should the assistant help with?</h1>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/70">It suggests, you decide. Nothing is sent or changed without your OK.</p>
                  <form {...formProps(submitHelp)} className="mt-7 grid gap-6">
                    <CheckboxCards
                      aria-label="What the assistant helps with" columns={2}
                      value={draft.help} onChange={(v) => { set("help", v); if (helpError && v.length) setHelpError(null) }}
                      isInvalid={!!helpError} errorMessage={helpError ?? undefined}
                    >
                      {HELP_OPTIONS.map((o) => <CheckboxCard key={o.id} value={o.id} title={o.title} description={o.description} icon={<o.icon />} />)}
                    </CheckboxCards>
                    <Button type="submit" size="lg" className="w-full">Continue <CornerDownLeft className="size-3.5 opacity-60" /></Button>
                  </form>
                </>
              ) : null}

              {/* 4 · Finish */}
              {screen === "finish" && !opened ? (
                <>
                  <h1 ref={headingRef} tabIndex={-1} className={heading}>You're all set.</h1>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/70">Here's what we'll set up. You can change any of it later.</p>
                  <form {...formProps(finish)} className="mt-7 grid gap-6">
                    <dl className="divide-y rounded-2xl border bg-card text-[13.5px]">
                      {([
                        ["Signed in as", <>{draft.email}<span className="text-muted-foreground"> · {draft.method === "google" ? "Google" : draft.method === "password" ? "password" : "email link"}</span></>, null],
                        ["Workspace", <>{draft.workspace}{joined ? <span className="text-muted-foreground"> · joining {INVITE.members.length} teammates</span> : null}</>, "workspace"],
                        ["Team size", draft.size, "workspace"],
                        ["Assistant helps with", helpTitles.join(", "), "assistant"],
                      ] as const).map(([k, v, edit]) => (
                        <div key={k} className="flex items-start gap-3 px-4 py-3">
                          <dt className="w-32 shrink-0 text-muted-foreground sm:w-36">{k}</dt>
                          <dd className="min-w-0 flex-1 break-words font-medium">{v}</dd>
                          {edit ? <Button variant="ghost" size="xs" className="-my-1 -mr-2" aria-label={\`Edit \${k.toLowerCase()}\`} onPress={() => setScreen(edit)}>Edit</Button> : null}
                        </div>
                      ))}
                    </dl>
                    <Button type="submit" size="lg" className="w-full" isPending={pending === "finish"}>Open Northwind <ArrowRight /></Button>
                  </form>
                </>
              ) : null}

              {opened ? (
                <>
                  <span className="grid size-10 place-items-center rounded-full bg-success text-success-foreground"><Check className="size-5" strokeWidth={2.5} /></span>
                  <h1 ref={headingRef} tabIndex={-1} className={cn(heading, "mt-5")}>{draft.workspace} is ready.</h1>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/70">
                    Opening Today. The assistant will start with {andList(helpTitles.map((t) => t.toLowerCase()))}, and show you each suggestion before anything changes.
                  </p>
                  <Button variant="outline" size="md" className="mt-7" onPress={restart}><RotateCcw /> Start over</Button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </main>
      <Toaster />
    </div>
  )
}
`;export{e as default};