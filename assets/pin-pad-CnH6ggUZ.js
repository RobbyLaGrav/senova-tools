var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button } from "@/components/ui/button"
import { LockOpen } from "@/components/ui/icons"
import { PinPad } from "@/components/ui/pin-pad"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Pin Pad",
  description: "A numeric keypad for PINs and amounts with a dot or currency display, press feedback, backspace and keyboard support.",
  category: "Inputs",
  tags: ["pin", "passcode", "keypad", "numpad", "amount", "lock screen", "pos", "payment"],
  agent: "Use on touch-first screens: unlock with a PIN (mode='pin', length, onComplete) or enter an amount (mode='amount', currency, maxAmount). Set isInvalid + message after a wrong PIN to shake and show the error. keyboard='focus' (default) or 'global'. For PINs typed on desktop use OtpField.",
} satisfies Meta

const CORRECT = "2580"

function UnlockDemo() {
  const [pin, setPin] = React.useState("")
  const [tries, setTries] = React.useState(3)
  const [invalid, setInvalid] = React.useState(false)
  const [unlocked, setUnlocked] = React.useState(false)
  if (unlocked) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-success/12 text-success">
          <LockOpen className="size-6" />
        </span>
        <div>
          <div className="font-semibold tracking-tight">Vault unlocked</div>
          <div className="text-sm text-muted-foreground">Payroll exports are available.</div>
        </div>
        <Button variant="outline" size="sm" onPress={() => { setUnlocked(false); setPin(""); setTries(3) }}>
          Lock again
        </Button>
      </div>
    )
  }
  return (
    <PinPad
      aria-label="Enter your PIN"
      value={pin}
      onChange={(v) => {
        setPin(v)
        setInvalid(false)
      }}
      isInvalid={invalid}
      message={invalid ? (tries > 0 ? \`Wrong PIN. \${tries} \${tries === 1 ? "try" : "tries"} left\` : "Locked for 5 minutes") : "Enter your PIN (hint: 2580)"}
      onComplete={(v) => {
        if (v === CORRECT) setUnlocked(true)
        else {
          setTries((t) => Math.max(0, t - 1))
          setInvalid(true)
          window.setTimeout(() => setPin(""), 450)
        }
      }}
      onBiometric={() => setUnlocked(true)}
    />
  )
}

function AmountDemo() {
  const [amount, setAmount] = React.useState("")
  const n = Number(amount || "0")
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <PinPad mode="amount" aria-label="Amount to send" value={amount} onChange={setAmount} maxAmount={5000} message="To Maya Chen · Lumen Studio" onComplete={() => n > 0 && send()} />
      <Button className="w-full max-w-72" isDisabled={n <= 0} onPress={send}>
        Send {n > 0 ? \`$\${n.toLocaleString("en-US", { minimumFractionDigits: amount.includes(".") ? 2 : 0, maximumFractionDigits: 2 })}\` : ""}
      </Button>
    </div>
  )
  function send() {
    toast.success(\`Sent $\${n.toFixed(2)} to Maya Chen\`, { description: "Arrives in about a minute." })
    setAmount("")
  }
}

export default function Example() {
  return (
    <div className="grid w-full max-w-xl items-start gap-6 @lg:grid-cols-2">
      <div className="flex justify-center rounded-2xl border bg-card p-6 shadow-xs">
        <UnlockDemo />
      </div>
      <div className="flex justify-center rounded-2xl border bg-card p-6 shadow-xs">
        <AmountDemo />
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};