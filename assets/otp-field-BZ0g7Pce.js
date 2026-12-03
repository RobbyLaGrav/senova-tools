var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { CheckCircle2, ShieldCheck } from "@/components/ui/icons"
import { Button } from "@/components/ui/button"
import { OtpField } from "@/components/ui/otp-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "OTP Field",
  description: "Six-slot one-time code input backed by a single real input: paste, SMS autofill, backspace and screen readers just work.",
  category: "Inputs",
  tags: ["otp", "2fa", "verification code", "pin", "one-time password", "mfa"],
  agent: "Use for 2FA and email/SMS verification codes. Props: length (default 6), value/onChange, onComplete(code) to auto-submit, groupSize (separator), charset numeric|alphanumeric, isInvalid + errorMessage. Never use for passwords.",
} satisfies Meta

export default function Example() {
  const [code, setCode] = useState("")
  const [verified, setVerified] = useState(false)
  return (
    <div className="grid w-full max-w-2xl grid-cols-[minmax(0,1fr)] items-center justify-items-center gap-8 @2xl:grid-cols-[344px_auto] @2xl:justify-items-start">
      <div className="flex w-full max-w-[360px] flex-col items-center gap-5 rounded-2xl border bg-card p-5 text-center shadow-xs">
        <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
          {verified ? <CheckCircle2 className="size-5" /> : <ShieldCheck className="size-5" />}
        </span>
        <div>
          <p className="font-semibold tracking-tight">{verified ? "You’re verified" : "Check your phone"}</p>
          <p className="mt-1 text-sm text-muted-foreground">We sent a 6-digit code to +1 (415) ••• 0142.</p>
        </div>
        <OtpField
          aria-label="Verification code"
          value={code}
          onChange={(v) => { setCode(v); setVerified(false) }}
          onComplete={(v) => setVerified(v === "428913")}
          description={code.length === 6 && !verified ? "Hint: try 428913" : undefined}
        />
        <Button className="w-full" isDisabled={code.length < 6} onPress={() => setVerified(code === "428913")}>Verify</Button>
        <p className="text-xs text-muted-foreground">Didn’t get it? <span className="font-medium text-foreground">Resend in 0:24</span></p>
      </div>
      <div className="flex min-w-0 max-w-full flex-col gap-6">
        <OtpField label="Recovery code" length={6} groupSize={3} charset="alphanumeric" defaultValue="K7PQ" />
        <OtpField label="Email code" length={4} groupSize={0} defaultValue="9051" isInvalid errorMessage="That code has expired." size="lg" />
      </div>
    </div>
  )
}
`;export{e as default};