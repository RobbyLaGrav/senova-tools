var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Dialog, Heading, Modal, ModalOverlay } from "react-aria-components"
import { ChevronLeft, ChevronRight, Download, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface LightboxItem {
  id: string
  /** Accessible description of the media (alt text). */
  alt: string
  title?: string
  caption?: string
  /** Image URL. Omit to render \`placeholder\` instead. */
  src?: string
  /** Custom media (video, gradient artwork). Takes priority over src. */
  render?: (size: "full" | "thumb") => React.ReactNode
}

export interface LightboxProps {
  items: LightboxItem[]
  /** Index of the open item (controlled). */
  index: number
  onIndexChange: (index: number) => void
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  /** Called by the download button; hidden when omitted. */
  onDownload?: (item: LightboxItem) => void
}

function Media({ item, size }: { item: LightboxItem; size: "full" | "thumb" }) {
  if (item.render) return <>{item.render(size)}</>
  if (item.src) return <img src={item.src} alt={size === "full" ? item.alt : ""} className="size-full object-contain" draggable={false} />
  return <div className="size-full bg-muted" />
}

const navBtn = cn(
  "absolute top-1/2 z-10 flex size-11 -translate-y-1/2 cursor-default items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md outline-none transition-[background-color,opacity,transform]",
  "data-[hovered]:bg-white/20 data-[pressed]:scale-95 data-[focus-visible]:ring-2 data-[focus-visible]:ring-white data-[disabled]:opacity-0",
)

/**
 * A full-screen media viewer: previous/next buttons, ← → keys, a thumbnail strip, captions and a counter.
 * Focus is trapped and returns to the opening thumbnail. Control with isOpen and index.
 */
export function Lightbox({ items, index, onIndexChange, isOpen, onOpenChange, onDownload }: LightboxProps) {
  const item = items[index]
  const go = (d: number) => onIndexChange(Math.min(items.length - 1, Math.max(0, index + d)))
  const thumbs = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    thumbs.current?.querySelector<HTMLElement>("[aria-current=true]")?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" })
  }, [index, isOpen])
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
      <Modal className="flex h-dvh w-full flex-col text-white outline-none data-[entering]:animate-zoom-in data-[exiting]:animate-zoom-out">
        <div
          className="contents"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") { e.preventDefault(); go(1) }
            if (e.key === "ArrowLeft") { e.preventDefault(); go(-1) }
          }}
        >
        <Dialog aria-label="Media viewer" className="flex h-full flex-col outline-none">
          {({ close }) => (
            <div className="flex h-full flex-col">
              <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-3 sm:px-6">
                <div className="min-w-0">
                  <Heading slot="title" className="truncate text-sm font-medium">{item?.title ?? item?.alt}</Heading>
                  <p className="text-xs tabular-nums text-white/60" aria-live="polite">{index + 1} of {items.length}</p>
                </div>
                <div className="flex items-center gap-1">
                  {onDownload && item ? (
                    <AriaButton aria-label="Download" onPress={() => onDownload(item)} className="flex size-9 cursor-default items-center justify-center rounded-full text-white/80 outline-none data-[hovered]:bg-white/10 data-[hovered]:text-white data-[focus-visible]:ring-2 data-[focus-visible]:ring-white">
                      <Download className="size-[18px]" />
                    </AriaButton>
                  ) : null}
                  <AriaButton aria-label="Close" onPress={close} className="flex size-9 cursor-default items-center justify-center rounded-full text-white/80 outline-none data-[hovered]:bg-white/10 data-[hovered]:text-white data-[focus-visible]:ring-2 data-[focus-visible]:ring-white">
                    <X className="size-5" />
                  </AriaButton>
                </div>
              </div>
              <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
                <AriaButton aria-label="Previous" onPress={() => go(-1)} isDisabled={index === 0} className={cn(navBtn, "left-3 sm:left-6")}>
                  <ChevronLeft className="size-5" />
                </AriaButton>
                {item ? (
                  <figure key={item.id} className="flex h-full max-h-full w-full max-w-5xl animate-zoom-in flex-col items-center justify-center gap-3">
                    <div role="img" aria-label={item.alt} className="aspect-[3/2] max-h-[calc(100%-2.5rem)] w-full overflow-hidden rounded-xl shadow-2xl">
                      <Media item={item} size="full" />
                    </div>
                    {item.caption ? <figcaption className="max-w-2xl text-center text-sm text-white/70">{item.caption}</figcaption> : null}
                  </figure>
                ) : null}
                <AriaButton aria-label="Next" onPress={() => go(1)} isDisabled={index === items.length - 1} className={cn(navBtn, "right-3 sm:right-6")}>
                  <ChevronRight className="size-5" />
                </AriaButton>
              </div>
              <div ref={thumbs} role="group" aria-label="Thumbnails" className="flex shrink-0 justify-start gap-2 overflow-x-auto px-4 py-4 sm:justify-center">
                {items.map((it, i) => (
                  <AriaButton
                    key={it.id}
                    aria-label={\`Show \${it.title ?? it.alt}\`}
                    aria-current={i === index}
                    onPress={() => onIndexChange(i)}
                    className={cn(
                      "h-12 w-16 shrink-0 cursor-default overflow-hidden rounded-lg outline-none ring-offset-2 ring-offset-black transition-[opacity,box-shadow,transform]",
                      "data-[hovered]:opacity-100 data-[focus-visible]:ring-2 data-[focus-visible]:ring-white",
                      i === index ? "opacity-100 ring-2 ring-white" : "opacity-50",
                    )}
                  >
                    <Media item={it} size="thumb" />
                  </AriaButton>
                ))}
              </div>
            </div>
          )}
        </Dialog>
        </div>
      </Modal>
    </ModalOverlay>
  )
}

export interface LightboxGalleryProps extends Omit<LightboxProps, "index" | "onIndexChange" | "isOpen" | "onOpenChange"> {
  className?: string
}

/** A responsive thumbnail grid that opens a Lightbox at the pressed item. */
export function LightboxGallery({ items, className, ...props }: LightboxGalleryProps) {
  const [index, setIndex] = React.useState(0)
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <div className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3", className)}>
        {items.map((it, i) => (
          <AriaButton
            key={it.id}
            aria-label={\`Open \${it.title ?? it.alt}\`}
            onPress={() => {
              setIndex(i)
              setOpen(true)
            }}
            className="group relative aspect-[3/2] cursor-zoom-in overflow-hidden rounded-xl outline-none ring-offset-2 ring-offset-background transition-shadow data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
          >
            <div className="size-full transition-transform duration-500 ease-out-expo group-data-[hovered]:scale-105">
              <Media item={it} size="thumb" />
            </div>
            {it.title ? (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pb-2 pt-6 text-left text-xs font-medium text-white opacity-0 transition-opacity group-data-[hovered]:opacity-100 group-data-[focus-visible]:opacity-100">
                {it.title}
              </span>
            ) : null}
          </AriaButton>
        ))}
      </div>
      <Lightbox {...props} items={items} index={index} onIndexChange={setIndex} isOpen={open} onOpenChange={setOpen} />
    </>
  )
}
`;export{e as default};