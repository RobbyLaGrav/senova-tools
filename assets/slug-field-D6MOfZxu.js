var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { SlugField, type SlugAvailability, type SlugStatus } from "@/components/ui/slug-field"
import { TextField } from "@/components/ui/text-field"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Globe } from "@/components/ui/icons"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Slug Field",
  description: "A URL slug input that follows its title until edited by hand, shows the site prefix, validates format and length, and checks availability with suggestions.",
  category: "Inputs",
  tags: ["slug", "permalink", "url", "handle", "path", "seo", "availability", "username"],
  agent:
    "Use under a title field in CMS, product, workspace or profile forms. Pass \`title\`, \`prefix\` and an async \`checkAvailability(slug, { signal })\` that resolves a boolean or { available, suggestions }; read \`onStatusChange\` to block saving until \\"available\\". \`slugify\` is exported for server-side use. For free text use TextField.",
} satisfies Meta

const TAKEN = new Set(["pricing", "about", "blog", "contact"])

function check(slug: string, { signal }: { signal: AbortSignal }): Promise<SlugAvailability> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => {
      if (!TAKEN.has(slug)) return resolve(true)
      const ideas = [\`\${slug}-2026\`, \`\${slug}-guide\`, \`our-\${slug}\`].filter((s) => !TAKEN.has(s))
      resolve({ available: false, suggestions: ideas })
    }, 650)
    signal.addEventListener("abort", () => {
      clearTimeout(t)
      reject(new DOMException("Aborted", "AbortError"))
    })
  })
}

const SAMPLE_TITLES = ["Pricing", "Crème brûlée & Co: catering for offices", "About"]

export default function Example() {
  const [title, setTitle] = React.useState("Spring cleaning checklist for small offices")
  const [slug, setSlug] = React.useState("")
  const [linked, setLinked] = React.useState(true)
  const [status, setStatus] = React.useState<SlugStatus>("checking")
  const [published, setPublished] = React.useState<string | null>(null)

  return (
    <div className="w-full max-w-xl rounded-2xl border bg-card shadow-xs">
      <div className="flex items-center justify-between gap-3 border-b px-5 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-sm font-semibold tracking-tight">New post</span>
          <Badge variant={published ? "success" : "outline"} size="sm">{published ? "Published" : "Draft"}</Badge>
        </div>
        <span className="truncate text-xs text-muted-foreground">Northwind Journal</span>
      </div>
      <div className="flex flex-col gap-4 p-5">
        <TextField label="Title" value={title} onChange={setTitle} placeholder="Give your post a title" />
        <div className="-mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Try:</span>
          {SAMPLE_TITLES.map((t) => (
            <Button key={t} size="xs" variant="outline" onPress={() => setTitle(t)} className="max-w-full">
              <span className="truncate">{t}</span>
            </Button>
          ))}
        </div>
        <SlugField
          title={title}
          value={slug}
          onChange={setSlug}
          isLinked={linked}
          onLinkedChange={setLinked}
          prefix="northwind.co/blog/"
          checkAvailability={check}
          onStatusChange={setStatus}
          maxLength={48}
        />
        <div className="rounded-xl border bg-muted/30 p-3">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Globe aria-hidden className="size-3.5" />
            <span className="truncate">
              northwind.co/blog/<span className="font-medium text-foreground">{slug || "…"}</span>
            </span>
          </div>
          <p className="mt-1 truncate text-sm font-medium text-info">{title || "Untitled post"}</p>
          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">A room-by-room list our crews use to reset a 2,000 sq ft office in under three hours.</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t px-5 py-3">
        <span className="text-xs text-muted-foreground">{linked ? "Slug follows the title" : "Slug edited by hand"}</span>
        <Button
          size="sm"
          isDisabled={status !== "available"}
          onPress={() => {
            setPublished(slug)
            toast.success("Post published", { description: \`northwind.co/blog/\${slug}\` })
          }}
        >
          {status === "checking" ? "Checking…" : "Publish"}
        </Button>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};