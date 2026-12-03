var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { TextRotate } from "@/components/ui/text-rotate"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Text Rotate",
  description: "Cycles words in place with a per-letter slide, blur or 3D drop transition, resizing smoothly to each word.",
  category: "Motion",
  tags: ["rotating text", "word cycle", "hero", "headline", "flip words", "animated text"],
  agent: "Put <TextRotate words={[...]} /> inline in a headline. transition: slide (default), blur, drop. interval in ms. wordClassName to colour the word (e.g. text-primary). Keep words similar in length and meaning.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex flex-col items-center gap-10 text-center">
      <h2 className="text-5xl font-semibold tracking-tight">
        Build{" "}
        <TextRotate words={["dashboards", "storefronts", "admin tools", "AI apps"]} wordClassName="text-primary" />
        <br />
        in an afternoon.
      </h2>
      <div className="grid gap-6 text-2xl font-medium tracking-tight sm:grid-cols-2">
        <p className="rounded-xl border bg-card px-6 py-5 shadow-xs">
          Feels{" "}
          <TextRotate transition="blur" interval={2000} words={["fast", "calm", "obvious", "yours"]} wordClassName="font-display text-3xl italic" />
        </p>
        <p className="rounded-xl border bg-card px-6 py-5 shadow-xs">
          Status:{" "}
          <TextRotate transition="drop" interval={1800} words={["Queued", "Building", "Testing", "Live"]} wordClassName="font-mono text-xl text-success" />
        </p>
      </div>
    </div>
  )
}
`;export{e as default};