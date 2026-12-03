var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Toaster } from "@/components/ui/toast"
import { VersionHistory, type DocumentVersion } from "@/components/ui/version-history"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Version History",
  description: "Versions grouped by day with author, inline rename and a word diff against the current text; restore confirms, saves a new version and offers Undo.",
  category: "Collaboration",
  tags: ["versions", "history", "revisions", "diff", "restore", "undo", "audit", "document"],
  agent: "Use beside any document or record that keeps revisions. Pass \`defaultVersions\` (or \`versions\` + \`onVersionsChange\`) newest first with \`content\` as plain text, \`currentUser\` for restores and \`now\` for stable day grouping. Set \`automated\` on assistant or autosave versions to show the assistant mark. Needs <Toaster/> for the Undo toast. For a line-based code diff use DiffViewer instead.",
} satisfies Meta

const NOW = new Date(2026, 10, 28, 16, 40).getTime()
const at = (daysAgo: number, h: number, m: number) => {
  const d = new Date(NOW)
  d.setDate(d.getDate() - daysAgo)
  d.setHours(h, m, 0, 0)
  return d.getTime()
}

const P1 = "Harbor View Dental: cleaning proposal\\n\\nNorthwind Cleaning will clean all four operatories, the waiting room and the staff kitchen every weeknight after 18:00."
const P2_OLD = "Deep clean of the operatories every Friday, including floors, chairs and handles."
const P2_NEW = "Deep clean of all four operatories every second Thursday, including floors, chairs, lights and handles."
const P3_OLD = "Price: $2,450 per month, plus a $45 supplies surcharge per visit."
const P3_NEW = "Price: $2,380 per month. The supplies surcharge is waived for the first three months."
const P4 = "Start date: Monday, December 2. Theo Park leads the Eastside crew and is the on-site contact."
const P4_OLD = "Start date: to be agreed."

const doc = (...parts: string[]) => parts.join("\\n\\n")

const VERSIONS: DocumentVersion[] = [
  {
    id: "v6",
    author: { name: "Rosa Delgado" },
    savedAt: at(0, 16, 22),
    summary: "Moved the deep clean to every second Thursday.",
    content: doc(P1, P2_NEW, P3_NEW, P4),
  },
  {
    id: "v5",
    automated: true,
    savedAt: at(0, 11, 5),
    summary: "Applied the waived surcharge from Dana's email and updated the monthly price.",
    content: doc(P1, P2_OLD, P3_NEW, P4),
  },
  {
    id: "v4",
    name: "Sent to client",
    author: { name: "Amara Okafor" },
    savedAt: at(1, 17, 48),
    summary: "Added the start date and the on-site contact.",
    content: doc(P1, P2_OLD, P3_OLD, P4),
  },
  {
    id: "v3",
    author: { name: "Theo Park" },
    savedAt: at(1, 9, 30),
    summary: "Added the staff kitchen to the nightly scope.",
    content: doc(P1, P2_OLD, P3_OLD, P4_OLD),
  },
  {
    id: "v2",
    automated: true,
    savedAt: at(3, 14, 12),
    summary: "Autosave while editing pricing.",
    content: doc(P1.replace(", the waiting room and the staff kitchen", " and the waiting room"), P2_OLD, P3_OLD, P4_OLD),
  },
  {
    id: "v1",
    name: "First draft",
    author: { name: "Amara Okafor" },
    savedAt: at(3, 10, 2),
    summary: "Created from the Dental practices template.",
    content: doc(P1.replace(", the waiting room and the staff kitchen", " and the waiting room").replace("every weeknight", "three nights a week"), P2_OLD, "Price: $2,450 per month.", P4_OLD),
  },
]

export default function Example() {
  return (
    <div className="w-full max-w-4xl">
      <VersionHistory defaultVersions={VERSIONS} currentUser={{ name: "Amara Okafor" }} now={NOW} />
      <Toaster />
    </div>
  )
}
`;export{e as default};