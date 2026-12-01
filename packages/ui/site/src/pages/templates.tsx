// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { ArrowRight, ExternalLink } from "@/components/ui/icons"
import { blocks, installCommand } from "@site/registry"
import { BlockCard } from "@site/pages/catalog"
import { CopyButton } from "@site/parts/preview"
import { A, withBase } from "@site/router"

const FEATURED = "template-daylight-crm"

export default function Templates() {
  const list = blocks.filter((b) => b.meta.category === "Templates")
  const featured = list.find((b) => b.slug === FEATURED) ?? list[0]
  const rest = list.filter((b) => b !== featured)
  const cmd = featured ? installCommand(featured.slug) : ""
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-5xl font-semibold tracking-tight">Templates</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">Complete, working apps assembled from Senova UI blocks. Start here, then change the data and copy. Each one installs with a single command.</p>
        </div>
        <span className="rounded-full border px-3 py-1 text-sm tabular-nums text-muted-foreground">{list.length} templates</span>
      </div>

      {featured ? (
        <section aria-label="Featured template" className="mt-10 grid gap-8 overflow-hidden rounded-3xl border bg-card p-4 sm:p-6 lg:grid-cols-[1.6fr_1fr] lg:items-center">
          <A href={`/templates/${featured.slug}`} aria-label={`Open the ${featured.meta.title} template`} className="group relative block aspect-[16/10] overflow-hidden rounded-2xl border bg-muted/30">
            <iframe title={featured.meta.title} src={withBase(`/view/blocks/${featured.slug}`)} className="pointer-events-none absolute left-0 top-0 h-[200%] w-[200%] origin-top-left scale-50 border-0" tabIndex={-1} />
            <span className="absolute inset-0 transition group-hover:bg-foreground/[0.03]" />
          </A>
          <div className="px-1 lg:pr-4">
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">Featured</span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight">{featured.meta.title.replace(/^Template: /, "")}</h2>
            <p className="mt-3 text-muted-foreground">{featured.meta.description}</p>
            <div className="mt-5 flex flex-wrap gap-1.5">{(featured.meta.tags ?? []).slice(0, 6).map((t) => <span key={t} className="rounded-md border px-2 py-0.5 text-xs text-muted-foreground">{t}</span>)}</div>
            <div className="mt-6 flex items-center gap-2 overflow-hidden rounded-xl border bg-muted/40 px-3 py-2 font-mono text-xs"><span className="select-none text-muted-foreground">$</span><span className="flex-1 truncate">{cmd}</span><CopyButton text={cmd} /></div>
            <div className="mt-5 flex flex-wrap gap-2">
              <A href={`/templates/${featured.slug}`} className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90">Open template <ArrowRight className="size-4" /></A>
              <a href={withBase(`/view/blocks/${featured.slug}`)} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition hover:bg-muted">Full screen <ExternalLink className="size-3.5" /></a>
            </div>
          </div>
        </section>
      ) : null}

      <h2 className="mt-16 text-sm font-semibold uppercase tracking-wider text-muted-foreground">All templates</h2>
      <div className="mt-5 grid gap-x-8 gap-y-10 md:grid-cols-2 2xl:grid-cols-3">
        {rest.map((e) => <BlockCard key={e.slug} e={e} base="/templates" detail />)}
      </div>
      {list.length === 0 ? <p className="mt-10 text-muted-foreground">Templates are on their way.</p> : null}
    </main>
  )
}
