// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { blocks } from "@site/registry"
import { BlockCard } from "@site/pages/catalog"

export default function Templates() {
  const list = blocks.filter((b) => b.meta.category === "Templates")
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6">
      <h1 className="text-5xl font-semibold tracking-tight">Templates</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">Complete, working apps assembled from Senova UI blocks. Start here, then change the data and copy. Each one installs with a single command.</p>
      <div className="mt-10 grid gap-8 md:grid-cols-2 2xl:grid-cols-3">
        {list.map((e) => <BlockCard key={e.slug} e={e} base="/templates" />)}
      </div>
      {list.length === 0 ? <p className="mt-10 text-muted-foreground">Templates are on their way.</p> : null}
    </main>
  )
}
