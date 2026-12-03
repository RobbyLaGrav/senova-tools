var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, composeRenderProps, type ButtonProps as AriaButtonProps } from "react-aria-components"
import { cva } from "class-variance-authority"
import { ArrowLeft, ChevronLeft } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

type Look = "ios" | "material"
const LookContext = React.createContext<Look>("ios")

/** Reads how far a scroll container has scrolled (clamped at 0), updated once per frame. */
export function useScrollOffset(scrollRef?: React.RefObject<HTMLElement | null>) {
  const [y, setY] = React.useState(0)
  React.useEffect(() => {
    const el = scrollRef?.current
    if (!el) return
    let frame = 0
    const read = () => {
      frame = 0
      setY(Math.max(0, Math.round(el.scrollTop)))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    read()
    el.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      el.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(frame)
    }
  }, [scrollRef])
  return y
}

export const appBarVariants = cva("sticky top-0 z-10 box-content flex h-12 items-center gap-1 px-2 transition-[background-color,box-shadow,border-color] duration-200", {
  variants: {
    look: {
      // Three columns so a long title and a back label never overlap: the title takes what it needs (up to 60%), the sides share the rest.
      ios: "grid grid-cols-[minmax(min-content,1fr)_fit-content(60%)_minmax(min-content,1fr)] border-b border-transparent data-[scrolled]:border-border data-[scrolled]:bg-background/80 data-[scrolled]:backdrop-blur-xl data-[scrolled]:backdrop-saturate-150",
      material: "h-14 gap-0.5 bg-background data-[scrolled]:bg-card data-[scrolled]:shadow-md dark:data-[scrolled]:bg-muted",
    },
  },
  defaultVariants: { look: "ios" },
})

export interface AppBarProps extends Omit<React.ComponentProps<"header">, "title"> {
  /** The screen's title. Shown large under the bar in large-title mode, and compact in the bar once scrolled. */
  title: React.ReactNode
  /** "ios" centres the compact title with a translucent bar and hairline; "material" left-aligns it and lifts the bar with elevation. */
  look?: Look
  /** Big title under the bar that collapses into the compact title as \`scrollRef\` scrolls. */
  largeTitle?: boolean
  /** The scroll container to watch (not the window). Render the AppBar as its first child so the bar sticks. */
  scrollRef?: React.RefObject<HTMLElement | null>
  /** Shows a back button. On iOS the label (the previous screen's title) sits next to the chevron. */
  backLabel?: string
  onBack?: () => void
  /** Actions before the title (after the back button). Use AppBarAction. */
  leading?: React.ReactNode
  /** Actions at the end of the bar. Use AppBarAction. */
  trailing?: React.ReactNode
  /** Content under the large title, usually a SearchField. Scrolls away with the title. */
  search?: React.ReactNode
  /** Heading level of the title. Default 1. */
  level?: 1 | 2 | 3
  /** Extra space above the bar (e.g. 44 for a phone status bar). The bar's background extends under it, as on a real device. */
  insetTop?: number | string
  /** Force the scrolled look (background, hairline or elevation) regardless of scroll position. */
  scrolled?: boolean
}

/**
 * The top bar of a phone app screen: back button with the previous screen's label, leading and trailing actions, and an
 * optional large title (plus search) that collapses into a compact title as the given scroll container scrolls.
 * Render it as the first child of the screen's scroll container and pass that container as \`scrollRef\`.
 */
export function AppBar({
  title,
  look = "ios",
  largeTitle = false,
  scrollRef,
  backLabel,
  onBack,
  leading,
  trailing,
  search,
  level = 1,
  scrolled: forceScrolled,
  insetTop,
  className,
  style,
  ...props
}: AppBarProps) {
  const y = useScrollOffset(scrollRef)
  const largeRef = React.useRef<HTMLDivElement>(null)
  const [largeH, setLargeH] = React.useState(52)
  React.useLayoutEffect(() => {
    const el = largeRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setLargeH(el.offsetHeight || 52))
    ro.observe(el)
    return () => ro.disconnect()
  }, [largeTitle])

  const H = \`h\${level}\` as "h1"
  // 0 while the large title is fully visible, 1 once it has slid under the bar.
  const collapse = largeTitle ? Math.min(1, Math.max(0, (y - largeH * 0.45) / (largeH * 0.45))) : 1
  const isScrolled = forceScrolled ?? (largeTitle ? y >= largeH - 4 : y > 0)
  const material = look === "material"

  const back = onBack ? (
    <AriaButton
      onPress={onBack}
      aria-label={backLabel ? \`Back to \${backLabel}\` : "Back"}
      className={cn(
        "flex h-10 min-w-10 shrink-0 cursor-default items-center rounded-full outline-none transition-[background-color,opacity] data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
        material ? "justify-center text-foreground data-[hovered]:bg-accent data-[pressed]:bg-accent [&_svg]:size-5" : "min-w-0 pr-2 text-primary data-[pressed]:opacity-50 [&_svg]:size-6",
      )}
    >
      {material ? <ArrowLeft aria-hidden /> : <ChevronLeft aria-hidden strokeWidth={2.25} className="-mr-0.5 shrink-0" />}
      {!material && backLabel ? <span className="truncate text-[17px]">{backLabel}</span> : null}
    </AriaButton>
  ) : null

  const compact = (
    <span
      aria-hidden={largeTitle || undefined}
      style={largeTitle ? { opacity: collapse, transform: \`translateY(\${(1 - collapse) * 6}px)\` } : undefined}
      className={cn(
        "truncate font-semibold tracking-tight text-foreground",
        material ? "min-w-0 flex-1 px-2 text-[20px] font-medium" : "pointer-events-none min-w-0 text-center text-[17px]",
      )}
    >
      {title}
    </span>
  )

  return (
    <LookContext.Provider value={look}>
      <header
        data-look={look}
        data-scrolled={isScrolled || undefined}
        {...props}
        style={insetTop != null ? { paddingTop: insetTop, ...style } : style}
        className={cn(appBarVariants({ look }), className)}
      >
        <div className={cn("flex items-center", material ? "shrink-0" : "min-w-0")}>
          {back}
          {leading ? <div className="flex shrink-0 items-center">{leading}</div> : null}
        </div>
        {largeTitle ? compact : <H className={cn("contents")}>{compact}</H>}
        <div className={cn("flex shrink-0 items-center justify-end", material ? "ml-auto gap-0.5" : "min-w-0")}>{trailing}</div>
      </header>
      {largeTitle || search ? (
        <div ref={largeRef} className={cn("px-4 pb-2", material ? "pt-4" : "pt-0.5")}>
          {largeTitle ? (
            <H
              style={{ opacity: 1 - collapse * 0.6 }}
              className={cn("truncate font-bold leading-tight tracking-tight text-foreground", material ? "text-[28px] font-normal" : "text-[32px]")}
            >
              {title}
            </H>
          ) : null}
          {search ? <div className="mt-2">{search}</div> : null}
        </div>
      ) : null}
    </LookContext.Provider>
  )
}

export interface AppBarActionProps extends AriaButtonProps {
  /** Required for icon-only actions. */
  "aria-label"?: string
}

/** A bar button: text (iOS tint) or an icon. Icon-only actions need an \`aria-label\`. Takes the look from its AppBar. */
export function AppBarAction({ className, ...props }: AppBarActionProps) {
  const look = React.useContext(LookContext)
  return (
    <AriaButton
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "inline-flex h-10 min-w-10 shrink-0 cursor-default items-center justify-center gap-1 rounded-full px-2 outline-none transition-[background-color,opacity]",
          "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[disabled]:opacity-40 [&_svg]:size-5 [&_svg]:shrink-0",
          look === "material"
            ? "text-foreground data-[hovered]:bg-accent data-[pressed]:bg-accent"
            : "text-[17px] text-primary data-[pressed]:opacity-50 [&_svg]:size-[22px]",
          c,
        ),
      )}
    />
  )
}
`;export{e as default};