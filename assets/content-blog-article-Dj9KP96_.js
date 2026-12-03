var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Link as AriaLink } from "react-aria-components"
import { ArrowLeft, Bookmark, Check, Heart, Link2 } from "@/components/ui/icons"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/ui/code-block"
import { Prose } from "@/components/ui/prose"
import { TableOfContents } from "@/components/ui/table-of-contents"
import { LinkedInIcon, XIcon } from "@/components/ui/brand-icons"
import { cn } from "@/lib/utils"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Blog: full article page",
  description: "Complete long-form article: header with author and reading time, cover, prose body with headings, code, pull quote and figure, sticky table of contents with scrollspy, share rail, author card and related posts.",
  category: "Content",
  tags: ["blog", "article", "post", "prose", "toc", "long-form", "reading", "author"],
  agent: "Use as the blog post template. Replace ARTICLE, the JSX body inside <Prose>, TOC ids (must match heading ids) and RELATED. The like and bookmark buttons toggle locally.",
  height: 1900,
} satisfies Meta

const ARTICLE = {
  category: "Engineering",
  title: "How we cut cold-start time by 71% with lazy hydration",
  dek: "Our app took 2.8 seconds to become interactive on a mid-range Android phone. Here's the profiling, the dead ends and the one change that mattered most.",
  author: "Owen Bennett",
  role: "Staff Engineer, Halcyon",
  date: "November 24, 2026",
  minutes: 9,
}

const TOC = [
  { id: "a-baseline", label: "Measuring the baseline" },
  { id: "a-suspects", label: "The usual suspects" },
  { id: "a-islands", label: "Hydrating on demand", level: 2 },
  { id: "a-islands-code", label: "The implementation", level: 3 },
  { id: "a-results", label: "Results" },
  { id: "a-next", label: "What's next" },
]

const RELATED = [
  { title: "Building a CRDT you can actually debug", tag: "Engineering", minutes: 12, hue: 200 },
  { title: "Offline mode, three years later", tag: "Engineering", minutes: 10, hue: 50 },
  { title: "Shortcuts for everything", tag: "Design", minutes: 6, hue: 330 },
]

const CODE = \`export function Island({ load, fallback }: IslandProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [Component, setComponent] = useState<ComponentType | null>(null)

  useEffect(() => {
    const io = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      const mod = await load()        // fetch the chunk only when visible
      startTransition(() => setComponent(() => mod.default))
    }, { rootMargin: "200px" })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [load])

  return <div ref={ref}>{Component ? <Component /> : fallback}</div>
}\`

function ShareButton({ label, children, onPress, active }: { label: string; children: React.ReactNode; onPress?: () => void; active?: boolean }) {
  return (
    <Button variant="outline" size="icon" aria-label={label} onPress={onPress} className={cn("rounded-full", active && "border-primary/40 bg-primary/10 text-primary")}>
      {children}
    </Button>
  )
}

export default function ContentBlogArticle() {
  const [liked, setLiked] = React.useState(false)
  const [saved, setSaved] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const share = (to: "X" | "LinkedIn" | "link") => {
    const url = typeof location !== "undefined" ? location.href.split("#")[0]! : ""
    if (to === "link") {
      void navigator.clipboard?.writeText(url).catch(() => {})
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
      toast.success("Link copied")
    } else toast(\`Sharing to \${to}\`, { description: "A share window opens with the title and link filled in." })
  }

  return (
    <article className="bg-background px-4 py-12 sm:px-6 lg:py-16">
      <header className="mx-auto max-w-3xl text-center">
        <AriaLink href="#" onPress={() => toast("Back to the Journal")} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground outline-none data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
          <ArrowLeft className="size-3.5" /> Journal
        </AriaLink>
        <p className="mt-8 text-sm font-medium text-primary">{ARTICLE.category}</p>
        <h1 className="mt-3 text-balance text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">{ARTICLE.title}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg text-muted-foreground">{ARTICLE.dek}</p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Avatar name={ARTICLE.author} size="md" />
          <div className="text-left text-sm leading-tight">
            <p className="font-medium">{ARTICLE.author}</p>
            <p className="text-muted-foreground">{ARTICLE.date} · {ARTICLE.minutes} min read</p>
          </div>
        </div>
      </header>

      <figure className="mx-auto mt-12 max-w-5xl">
        <div aria-hidden className="relative aspect-[21/9] overflow-hidden rounded-3xl border bg-gradient-to-br from-chart-1/25 via-background to-chart-2/25">
          <svg viewBox="0 0 1000 430" preserveAspectRatio="none" className="absolute inset-0 size-full">
            <defs>
              <linearGradient id="cs-before" x1="0" x2="1"><stop offset="0" stopColor="var(--color-destructive)" stopOpacity="0.7" /><stop offset="1" stopColor="var(--color-destructive)" stopOpacity="0.3" /></linearGradient>
              <linearGradient id="cs-after" x1="0" x2="1"><stop offset="0" stopColor="var(--color-success)" stopOpacity="0.8" /><stop offset="1" stopColor="var(--color-success)" stopOpacity="0.4" /></linearGradient>
            </defs>
            {[0, 1, 2, 3, 4].map((i) => <line key={i} x1="80" x2="940" y1={80 + i * 70} y2={80 + i * 70} stroke="var(--color-border)" />)}
            <rect x="80" y="120" width="780" height="46" rx="10" fill="url(#cs-before)" />
            <rect x="80" y="260" width="226" height="46" rx="10" fill="url(#cs-after)" />
            <text x="880" y="150" fontSize="22" fill="var(--color-foreground)" fontFamily="var(--font-mono)">2.8s</text>
            <text x="326" y="290" fontSize="22" fill="var(--color-foreground)" fontFamily="var(--font-mono)">0.81s</text>
            <text x="80" y="104" fontSize="16" fill="var(--color-muted-foreground)">Before: full hydration</text>
            <text x="80" y="244" fontSize="16" fill="var(--color-muted-foreground)">After: islands + lazy hydration</text>
          </svg>
        </div>
        <figcaption className="mt-3 text-center text-sm text-muted-foreground">Time to interactive on a Moto G Power, median of 30 runs.</figcaption>
      </figure>

      <div className="mx-auto mt-14 grid max-w-6xl gap-10 lg:grid-cols-[3.5rem_minmax(0,1fr)_14rem]">
        <aside className="hidden lg:block">
          <div className="sticky top-8 flex flex-col gap-2">
            <ShareButton label={liked ? "Unlike" : "Like"} active={liked} onPress={() => setLiked((v) => !v)}><Heart className={cn(liked && "fill-current")} /></ShareButton>
            <ShareButton label={saved ? "Remove bookmark" : "Bookmark"} active={saved} onPress={() => setSaved((v) => !v)}><Bookmark className={cn(saved && "fill-current")} /></ShareButton>
            <div className="my-1 h-px bg-border" />
            <ShareButton label="Share on X" onPress={() => share("X")}><XIcon /></ShareButton>
            <ShareButton label="Share on LinkedIn" onPress={() => share("LinkedIn")}><LinkedInIcon /></ShareButton>
            <ShareButton label="Copy link" active={copied} onPress={() => share("link")}>{copied ? <Check /> : <Link2 />}</ShareButton>
          </div>
        </aside>

        <div className="min-w-0">
          <Prose size="lg" className="mx-auto">
            <p>Every performance project starts with a number someone is embarrassed by. Ours was <strong>2.8 seconds</strong>: the time between tapping the Halcyon icon on a mid-range Android phone and being able to type a single character.</p>
            <h2 id="a-baseline">Measuring the baseline</h2>
            <p>Before changing anything, we built a reproducible benchmark: a real device on a shelf, a script that cold-launches the app 30 times, and a dashboard that tracks the median and p95. Laptops lie; cheap phones don't.</p>
            <ul>
              <li><strong>Script evaluation</strong> took 1.1s, mostly our editor and its plugins.</li>
              <li><strong>Hydration</strong> took 1.3s, re-running every component on the page.</li>
              <li><strong>Data</strong> took 0.4s, which was already cached locally.</li>
            </ul>
            <h2 id="a-suspects">The usual suspects</h2>
            <p>We tried the standard playbook first: tree-shaking, swapping a date library, moving fonts to <code>font-display: swap</code>. Together they saved 190ms. Useful, but nowhere near the goal.</p>
            <blockquote><p>"We were optimising the code that runs. The real win was deciding what doesn't need to run at all."</p></blockquote>
            <h3 id="a-islands">Hydrating on demand</h3>
            <p>Most of the screen at launch is static: the sidebar, the note list, yesterday's content. Only the editor needs to be interactive immediately. So we split the page into <em>islands</em> that hydrate when they scroll into view or receive input.</p>
            <h3 id="a-islands-code">The implementation</h3>
            <p>The core is about twenty lines. Each island renders server HTML as its fallback and loads its chunk the first time it's visible:</p>
          </Prose>
          <CodeBlock code={CODE} language="tsx" filename="island.tsx" highlightLines="9-10" className="mx-auto my-8 max-w-[68ch]" />
          <Prose size="lg" className="mx-auto">
            <figure>
              <div aria-hidden className="grid grid-cols-6 gap-2 rounded-xl border bg-muted/40 p-4">
                {Array.from({ length: 18 }, (_, i) => <div key={i} className={cn("h-8 rounded-md sm:h-10", [0, 3, 7, 8, 13].includes(i) ? "bg-primary/70" : "bg-foreground/10")} />)}
              </div>
              <figcaption>Highlighted islands hydrate at launch; the rest wait for interaction.</figcaption>
            </figure>
            <h2 id="a-results">Results</h2>
            <p>Time to interactive dropped from 2.8s to <strong>0.81s</strong>, a 71% improvement. Memory at launch fell by a third, and our crash rate on older devices went down with it.</p>
            <table>
              <thead><tr><th>Metric</th><th>Before</th><th>After</th></tr></thead>
              <tbody>
                <tr><td>Time to interactive</td><td>2.8s</td><td>0.81s</td></tr>
                <tr><td>JS evaluated at launch</td><td>1.9 MB</td><td>640 KB</td></tr>
                <tr><td>Memory at launch</td><td>212 MB</td><td>141 MB</td></tr>
              </tbody>
            </table>
            <h2 id="a-next">What's next</h2>
            <p>Next quarter we're moving the editor's plugin system to the same model, so a plugin only loads when you use it. If that kind of work excites you, <a href="#" onClick={(e) => { e.preventDefault(); toast("Opening careers", { description: "6 open roles in engineering." }) }}>we're hiring</a>.</p>
          </Prose>

          <div className="mx-auto mt-12 flex max-w-[68ch] flex-col gap-5 rounded-2xl border bg-card p-6 sm:flex-row sm:items-center">
            <Avatar name={ARTICLE.author} size="xl" />
            <div className="flex-1">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Written by</p>
              <p className="mt-1 text-lg font-semibold tracking-tight">{ARTICLE.author}</p>
              <p className="text-sm text-muted-foreground">{ARTICLE.role}. Writes about performance, sync engines and very slow phones.</p>
            </div>
            <Button variant="outline" size="sm">Follow</Button>
          </div>

          <div className="mx-auto mt-6 flex max-w-[68ch] items-center justify-center gap-2 lg:hidden">
            <ShareButton label={liked ? "Unlike" : "Like"} active={liked} onPress={() => setLiked((v) => !v)}><Heart className={cn(liked && "fill-current")} /></ShareButton>
            <ShareButton label="Share on X" onPress={() => share("X")}><XIcon /></ShareButton>
            <ShareButton label="Copy link" active={copied} onPress={() => share("link")}>{copied ? <Check /> : <Link2 />}</ShareButton>
          </div>
        </div>

        <aside className="hidden lg:block">
          <TableOfContents items={TOC} className="sticky top-8" />
        </aside>
      </div>

      <div className="mx-auto mt-20 max-w-6xl border-t pt-12">
        <h2 className="text-2xl font-semibold tracking-tight">Keep reading</h2>
        <ul className="mt-6 grid gap-6 md:grid-cols-3">
          {RELATED.map((r) => (
            <li key={r.title}>
              <AriaLink href="#" onPress={() => toast(\`Opening “\${r.title}”\`, { description: \`\${r.minutes} min read\` })} className="group block outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring">
                <div aria-hidden className="aspect-[16/9] rounded-2xl transition-transform duration-500 ease-out-expo group-data-[hovered]:scale-[1.02]" style={{ background: \`linear-gradient(135deg, oklch(0.75 0.12 \${r.hue}), oklch(0.45 0.14 \${(r.hue + 40) % 360}))\` }} />
                <p className="mt-4 text-xs text-muted-foreground"><span className="font-medium text-primary">{r.tag}</span> · {r.minutes} min read</p>
                <p className="mt-1 font-semibold tracking-tight group-data-[hovered]:underline">{r.title}</p>
              </AriaLink>
            </li>
          ))}
        </ul>
      </div>
      <Toaster />
    </article>
  )
}
`;export{e as default};