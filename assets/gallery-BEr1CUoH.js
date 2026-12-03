var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Dialog, Heading, Modal, ModalOverlay } from "react-aria-components"
import { ChevronLeft, ChevronRight, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Image } from "@/components/ui/image"

export interface GalleryItem {
  src: string
  alt: string
  caption?: string
  /** Grid tile aspect ratio. Default 4/3. */
  ratio?: number
}

export interface GalleryProps extends Omit<React.ComponentProps<"div">, "children"> {
  items: GalleryItem[]
  /** Columns at the widest breakpoint (2 on phones). Default 3. */
  columns?: 2 | 3 | 4 | 5
  /** "grid" uses equal tiles; "masonry" keeps each item's ratio in columns. */
  layout?: "grid" | "masonry"
  "aria-label"?: string
}

const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-3 lg:grid-cols-4", 5: "sm:grid-cols-3 lg:grid-cols-5" }
const masonryCols = { 2: "sm:columns-2", 3: "sm:columns-3", 4: "sm:columns-3 lg:columns-4", 5: "sm:columns-3 lg:columns-5" }

const viewerBtn = cn(
  "inline-flex size-10 items-center justify-center rounded-full bg-white/10 text-white outline-none ring-1 ring-white/15 backdrop-blur transition-[background-color,transform]",
  "data-[hovered]:bg-white/20 data-[pressed]:scale-95 data-[focus-visible]:ring-2 data-[focus-visible]:ring-white data-[disabled]:opacity-30",
)

/**
 * Responsive image grid (or masonry) that opens a full-screen viewer with prev/next, arrow keys, thumbnails and captions (React Aria Modal).
 * Every item needs \`alt\`. Use Carousel when only one image should show at a time.
 */
export function Gallery({ items, columns = 3, layout = "grid", className, ...props }: GalleryProps) {
  const [open, setOpen] = React.useState<number | null>(null)
  const current = open != null ? items[open] : undefined
  const go = (d: number) => setOpen((i) => (i == null ? i : (i + d + items.length) % items.length))
  const thumbs = React.useRef<HTMLDivElement>(null)
  const count = items.length
  React.useEffect(() => {
    if (open == null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setOpen((i) => (i == null ? i : (i + 1) % count))
      else if (e.key === "ArrowLeft") setOpen((i) => (i == null ? i : (i - 1 + count) % count))
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open != null, count])
  React.useEffect(() => {
    if (open == null) return
    thumbs.current?.querySelector<HTMLElement>(\`[data-index="\${open}"]\`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" })
  }, [open])

  const tile = (item: GalleryItem, i: number) => (
    <AriaButton
      key={i}
      aria-label={\`Open \${item.alt}\`}
      onPress={() => setOpen(i)}
      className={cn(
        "group relative block w-full overflow-hidden rounded-xl outline-none transition-shadow data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
        layout === "masonry" && "mb-3 break-inside-avoid",
      )}
    >
      <Image src={item.src} alt="" ratio={layout === "masonry" ? (item.ratio ?? 4 / 3) : 4 / 3} rounded="xl" className="transition-transform duration-700 ease-out-expo group-data-[hovered]:scale-[1.04]" />
      {item.caption ? (
        <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-1 bg-gradient-to-t from-black/70 to-transparent p-3 pt-8 text-left text-xs font-medium text-white opacity-0 transition-[opacity,transform] duration-300 group-data-[hovered]:translate-y-0 group-data-[hovered]:opacity-100 group-data-[focus-visible]:translate-y-0 group-data-[focus-visible]:opacity-100">
          {item.caption}
        </span>
      ) : null}
    </AriaButton>
  )

  return (
    <div {...props} className={cn("w-full", className)}>
      {layout === "masonry" ? (
        <div className={cn("columns-2 gap-3", masonryCols[columns])}>{items.map(tile)}</div>
      ) : (
        <div className={cn("grid grid-cols-2 gap-3", cols[columns])}>{items.map(tile)}</div>
      )}

      <ModalOverlay
        isOpen={open != null}
        onOpenChange={(o) => !o && setOpen(null)}
        isDismissable
        className="fixed inset-0 z-50 flex bg-black/90 backdrop-blur-sm data-[entering]:animate-fade-in data-[exiting]:animate-fade-out"
      >
        <Modal className="flex size-full outline-none data-[entering]:animate-zoom-in data-[exiting]:animate-zoom-out">
          <Dialog aria-label="Image viewer" className="relative size-full outline-none">
            {current ? (
              <div className="flex size-full flex-col">
                <div className="flex items-center justify-between gap-4 p-4 text-white">
                  <Heading slot="title" className="truncate text-sm font-medium">
                    {current.caption ?? current.alt}
                  </Heading>
                  <div className="flex items-center gap-3">
                    <span className="text-xs tabular-nums text-white/60" aria-live="polite">
                      {open! + 1} / {items.length}
                    </span>
                    <AriaButton slot="close" aria-label="Close viewer" className={viewerBtn}>
                      <X aria-hidden className="size-5" />
                    </AriaButton>
                  </div>
                </div>
                <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
                  <img key={open} src={current.src} alt={current.alt} className="max-h-full max-w-full animate-fade-in rounded-lg object-contain shadow-xl" />
                  <AriaButton aria-label="Previous image" onPress={() => go(-1)} className={cn(viewerBtn, "absolute left-4 top-1/2 -translate-y-1/2")}>
                    <ChevronLeft aria-hidden className="size-5" />
                  </AriaButton>
                  <AriaButton aria-label="Next image" onPress={() => go(1)} className={cn(viewerBtn, "absolute right-4 top-1/2 -translate-y-1/2")}>
                    <ChevronRight aria-hidden className="size-5" />
                  </AriaButton>
                </div>
                <div ref={thumbs} className="flex justify-center gap-2 overflow-x-auto p-4">
                  {items.map((it, i) => (
                    <AriaButton
                      key={i}
                      data-index={i}
                      aria-label={\`Show \${it.alt}\`}
                      aria-current={i === open ? "true" : undefined}
                      onPress={() => setOpen(i)}
                      className={cn(
                        "h-12 w-16 shrink-0 overflow-hidden rounded-md outline-none ring-2 transition-[opacity,box-shadow] data-[focus-visible]:ring-white",
                        i === open ? "opacity-100 ring-white" : "opacity-50 ring-transparent data-[hovered]:opacity-80",
                      )}
                    >
                      <img src={it.src} alt="" className="size-full object-cover" />
                    </AriaButton>
                  ))}
                </div>
              </div>
            ) : null}
          </Dialog>
        </Modal>
      </ModalOverlay>
    </div>
  )
}
`;export{e as default};