// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// One shared scenario for every lab direction, so the directions can be compared like for like: Dana runs sales at
// Northwind; it's Saturday 29 November, 09:12. An agent has found a signed contract and proposes moving Oakridge to Won.

export const STAGES = ["Talking", "Proposal", "Negotiating", "Won"] as const
export type Stage = (typeof STAGES)[number]
export type Deal = { id: string; name: string; amount: number; owner: string; age: string; agent?: boolean; note?: string }

export const DEALS: Record<Stage, Deal[]> = {
  Talking: [
    { id: "d1", name: "Cedar & Stone", amount: 18400, owner: "Dana Ortiz", age: "2d", note: "Walkthrough booked Tue" },
    { id: "d2", name: "Lumen Clinics", amount: 9200, owner: "Agent", age: "5h", agent: true, note: "Inbound from the pricing page" },
  ],
  Proposal: [
    { id: "d3", name: "Brightline Property", amount: 52800, owner: "Maya Chen", age: "1d", note: "Renewal terms drafted" },
    { id: "d4", name: "Harbor Labs", amount: 24000, owner: "Dana Ortiz", age: "4d", note: "Waiting on legal" },
  ],
  Negotiating: [
    { id: "d5", name: "Oakridge Apartments", amount: 31500, owner: "Jonah Okafor", age: "6d", note: "Signed PDF in inbox" },
    { id: "d6", name: "Fieldwork Studio", amount: 12750, owner: "Dana Ortiz", age: "3d", note: "Asked for net-45" },
  ],
  Won: [{ id: "d7", name: "Halcyon Coworking", amount: 52800, owner: "Maya Chen", age: "8h", note: "Closed overnight" }],
}

/** The agent's proposal used by every direction. */
export const PROPOSAL = {
  dealId: "d5",
  from: "Negotiating" as Stage,
  to: "Won" as Stage,
  reason: "A signed PDF from Oakridge arrived in the shared inbox at 08:12.",
}

export type Note = { id: number; time: string; who: string; agent?: boolean; text: string; needs?: boolean }
export const NOTES: Note[] = [
  { id: 1, time: "09:04", who: "Agent", agent: true, text: "Drafted renewal terms for Brightline. Waiting for your review.", needs: true },
  { id: 2, time: "08:40", who: "Maya Chen", text: "Closed Halcyon Coworking at $52,800." },
  { id: 3, time: "08:12", who: "Agent", agent: true, text: "Found a signed PDF from Oakridge in the shared inbox." },
  { id: 4, time: "Yesterday", who: "Jonah Okafor", text: "Sent revised pricing to Oakridge." },
]

export const METRICS = [
  { label: "Pipeline", value: 312000, display: "$312k", trend: [5, 6, 6, 8, 7, 9, 10] },
  { label: "Win rate", value: 34, display: "34%", trend: [30, 31, 29, 33, 32, 34, 34] },
  { label: "Sales cycle", value: 21, display: "21 days", trend: [30, 28, 27, 25, 24, 22, 21] },
]

export const INTENT_SUGGESTION = "Send Oakridge the welcome pack and book a kickoff call"

export const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n)
export const initials = (name: string) => name.split(" ").map((p) => p[0]).join("").slice(0, 2)

/** Move a deal between stages (immutably). */
export function moveDeal(s: Record<Stage, Deal[]>, id: string, to: Stage): Record<Stage, Deal[]> {
  const from = (Object.keys(s) as Stage[]).find((k) => s[k].some((d) => d.id === id))
  if (!from || from === to) return s
  const deal = s[from].find((d) => d.id === id)!
  return { ...s, [from]: s[from].filter((d) => d.id !== id), [to]: [deal, ...s[to]] }
}
