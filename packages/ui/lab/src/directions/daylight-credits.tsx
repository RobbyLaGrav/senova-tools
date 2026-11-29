// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Photo credits for the Daylight prototype. Every photo is from Wikimedia Commons under CC0, public domain, CC BY or
// CC BY-SA; credits.json records the author, licence and source page for each one.
import * as React from "react"
import "./daylight.css"

type Credit = { key: string; title: string; artist: string; license: string; page: string }

export default function DaylightCredits() {
  const [list, setList] = React.useState<Credit[]>([])
  React.useEffect(() => { fetch("/photos/credits.json").then((r) => r.json()).then(setList).catch(() => setList([])) }, [])
  return (
    <div className="dl min-h-screen">
      <div className="mx-auto max-w-[760px] px-6 py-16">
        <a href="#/daylight" className="text-[13px] text-[var(--ink-3)] hover:text-[var(--ink)]">← Back</a>
        <h1 className="serif mt-4 text-[40px] leading-tight">Photo credits</h1>
        <p className="mt-3 text-[15px] text-[var(--ink-2)]">All photographs come from Wikimedia Commons under the licence shown. Photos were resized and cropped for layout.</p>
        <ul className="mt-8 divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {list.map((c) => (
            <li key={c.key} className="flex gap-4 py-4">
              <img src={`/photos/${c.key}.jpg`} alt="" className="photo size-16 shrink-0 rounded-[8px]" />
              <div className="min-w-0 text-[13.5px]">
                <div className="font-semibold">{c.title.replace(/^File:/, "")}</div>
                <div className="text-[var(--ink-2)]">{c.artist} · {c.license}</div>
                <a href={c.page} className="break-all text-[12.5px] text-[var(--assist)] hover:underline">{c.page}</a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
