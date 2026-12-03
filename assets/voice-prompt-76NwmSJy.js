var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CarDisplay } from "@/components/ui/car-display"
import { VoicePrompt } from "@/components/ui/voice-prompt"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Voice Prompt",
  description: "A spoken-first question for drive-mode or hands-busy screens: one sentence, a listening waveform and two or three big answers. The default answer can fill a ring and pick itself after a few seconds, and any touch on the card pauses the auto-pick.",
  category: "Mobile",
  tags: ["mobile", "car", "drive mode", "voice", "speech", "confirm", "hands free", "dialog", "auto confirm", "countdown", "automotive"],
  agent: "Ask one short question that the driver can answer by voice or one tap: \`<VoicePrompt question=\\"Send 'Running 10 minutes late' to Dana?\\" detail=\\"Harper residence\\" choices={[{ id: 'send', label: 'Send', tone: 'primary' }, { id: 'cancel', label: 'Cancel' }]} autoChoice=\\"send\\" autoSeconds={6} listening onSelect={…} />\`. Only use autoChoice for safe, reversible answers. It draws the waveform; wire your own speech recognition to \`listening\` and \`onSelect\`. Remount (key) to ask again.",
} satisfies Meta

export default function Example() {
  const [round, setRound] = React.useState(0)
  const [result, setResult] = React.useState<string | null>(null)
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <CarDisplay title="Messages" time="9:12" width={640}>
        <div className="grid size-full place-items-center bg-[radial-gradient(circle_at_50%_120%,oklch(0.5_0.12_250/.25),transparent_60%)] p-[3cqw]">
          {result ? (
            <div className="text-center">
              <p className="text-[max(16px,3.2cqw)] font-semibold">{result === "send" ? "Sent to Dana" : "Not sent"}</p>
              <Button className="mt-4" variant="outline" onPress={() => { setResult(null); setRound(round + 1) }}>Ask again</Button>
            </div>
          ) : (
            <VoicePrompt
              key={round}
              className="w-[min(92%,30rem)]"
              question="Send ‘Running 10 minutes late’ to Dana?"
              detail="Harper residence · 9:30 job"
              choices={[{ id: "send", label: "Send", tone: "primary" }, { id: "cancel", label: "Cancel" }]}
              autoChoice="send"
              listening
              onSelect={setResult}
            />
          )}
        </div>
      </CarDisplay>
    </div>
  )
}
`;export{e as default};