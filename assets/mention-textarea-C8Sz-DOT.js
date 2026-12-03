var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { MentionTextarea, type MentionPerson } from "@/components/ui/mention-textarea"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Mention Textarea",
  description: "A textarea that suggests people when you type @, with keyboard navigation, avatars and caret-anchored suggestions.",
  category: "Inputs",
  tags: ["mention", "at mention", "textarea", "comment", "tag people", "autocomplete"],
  agent: "Use for comments and messages where people can be tagged. Props: people ({id,name,handle,description,avatar}[]), value/onChange(text, mentioned), trigger (default '@'), maxSuggestions, rows. Store mentioned ids from onChange; the text holds '@Name'.",
} satisfies Meta

const PEOPLE: MentionPerson[] = [
  { id: "1", name: "Maya Okafor", handle: "maya", description: "Design lead" },
  { id: "2", name: "Diego Alvarez", handle: "diego", description: "Frontend" },
  { id: "3", name: "Priya Raman", handle: "priya", description: "Product manager" },
  { id: "4", name: "Hiro Tanaka", handle: "hiro", description: "Platform" },
  { id: "5", name: "Elena Petrova", handle: "elena", description: "Data science" },
  { id: "6", name: "Marcus Webb", handle: "marcus", description: "Customer success" },
  { id: "7", name: "Grace Kim", handle: "grace", description: "Engineering manager" },
]

export default function Example() {
  const [mentioned, setMentioned] = useState<MentionPerson[]>([PEOPLE[2]])
  return (
    <div className="w-full max-w-lg rounded-xl border bg-card p-4 shadow-xs">
      <MentionTextarea
        label="Comment"
        people={PEOPLE}
        defaultValue="Looks great! @Priya Raman can we ship this Thursday? Looping in @m"
        onChange={(_, m) => setMentioned(m)}
        description="Type @ to mention a teammate. They’ll get a notification."
      />
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="truncate text-xs text-muted-foreground">
          {mentioned.length ? <>Notifying <span className="font-medium text-foreground">{mentioned.map((m) => m.name).join(", ")}</span></> : "No one mentioned yet"}
        </p>
        <Button size="sm" onPress={() => toast.success("Comment posted", { description: mentioned.length ? \`Notified \${mentioned.map((m) => m.name).join(", ")}.\` : "No one was mentioned." })}>Comment</Button>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};