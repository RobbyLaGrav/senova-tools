var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  Link as AriaLink,
  Disclosure,
  DisclosurePanel,
  Dialog as AriaDialog,
  Modal,
  ModalOverlay,
  Tooltip,
  TooltipTrigger,
  composeRenderProps,
  type ButtonProps as AriaButtonProps,
  type DisclosureProps,
} from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { ChevronRight, PanelLeft } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------------------------------------
 * Context
 * ----------------------------------------------------------------------------------------------*/

const SIDEBAR_WIDTH = "16rem"
const SIDEBAR_WIDTH_MOBILE = "18rem"
const SIDEBAR_WIDTH_ICON = "3rem"
const MOBILE_QUERY = "(max-width: 767px)"

export interface SidebarContextValue {
  /** "expanded" or "collapsed" on desktop. Mirrors \`open\`. */
  state: "expanded" | "collapsed"
  /** Desktop open state. */
  open: boolean
  setOpen: (open: boolean) => void
  /** Mobile sheet open state (below the md breakpoint). */
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  /** True below the md breakpoint, where the sidebar renders as an off-canvas sheet. */
  isMobile: boolean
  /** Toggle the right thing for the current breakpoint (desktop collapse or mobile sheet). */
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null)

/** Read and control the nearest SidebarProvider: \`{ state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar }\`. */
export function useSidebar() {
  const ctx = React.useContext(SidebarContext)
  if (!ctx) throw new Error("useSidebar must be used within a <SidebarProvider>.")
  return ctx
}

function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(false)
  React.useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY)
    const update = () => setIsMobile(mql.matches)
    update()
    mql.addEventListener("change", update)
    return () => mql.removeEventListener("change", update)
  }, [])
  return isMobile
}

export interface SidebarProviderProps extends React.ComponentProps<"div"> {
  /** Initial desktop open state when uncontrolled. Read it from a cookie or localStorage to restore the user's choice. */
  defaultOpen?: boolean
  /** Controlled desktop open state. */
  open?: boolean
  /** Called whenever the desktop open state changes. Persist the value here (cookie, localStorage, user settings). */
  onOpenChange?: (open: boolean) => void
  /** Key that toggles the sidebar together with ⌘ / Ctrl. Pass \`false\` to disable. Default "b". */
  keyboardShortcut?: string | false
}

/**
 * Owns sidebar state and lays out Sidebar + SidebarInset side by side. Wrap your whole app (or a fixed-height frame) in it.
 * Fills the viewport height by default (\`h-svh\`); pass a height class to embed it. ⌘B / Ctrl+B toggles.
 */
export function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  keyboardShortcut = "b",
  className,
  style,
  children,
  ...props
}: SidebarProviderProps) {
  const isMobile = useIsMobile()
  const [openMobile, setOpenMobile] = React.useState(false)
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const open = openProp ?? internalOpen
  const openRef = React.useRef(open)
  openRef.current = open

  const setOpen = React.useCallback(
    (value: boolean) => {
      if (openProp === undefined) setInternalOpen(value)
      onOpenChange?.(value)
    },
    [openProp, onOpenChange],
  )

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) setOpenMobile((o) => !o)
    else setOpen(!openRef.current)
  }, [isMobile, setOpen])

  React.useEffect(() => {
    if (!keyboardShortcut) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === keyboardShortcut.toLowerCase() && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey) {
        e.preventDefault()
        toggleSidebar()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [keyboardShortcut, toggleSidebar])

  // Close the mobile sheet when the viewport grows past the breakpoint.
  React.useEffect(() => {
    if (!isMobile) setOpenMobile(false)
  }, [isMobile])

  const value = React.useMemo<SidebarContextValue>(
    () => ({ state: open ? "expanded" : "collapsed", open, setOpen, openMobile, setOpenMobile, isMobile, toggleSidebar }),
    [open, setOpen, openMobile, isMobile, toggleSidebar],
  )

  return (
    <SidebarContext.Provider value={value}>
      <div
        data-slot="sidebar-wrapper"
        style={{ "--sidebar-width": SIDEBAR_WIDTH, "--sidebar-width-icon": SIDEBAR_WIDTH_ICON, ...style } as React.CSSProperties}
        className={cn("group/sidebar-wrapper flex h-svh w-full overflow-hidden has-[[data-variant=inset]]:bg-sidebar", className)}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  )
}

/* ------------------------------------------------------------------------------------------------
 * Sidebar
 * ----------------------------------------------------------------------------------------------*/

export interface SidebarProps extends React.ComponentProps<"div"> {
  /** "sidebar": flush with a border. "floating": an inset rounded panel. "inset": the main area becomes a raised card. */
  variant?: "sidebar" | "floating" | "inset"
  /** How it collapses on desktop: to an icon strip, fully off canvas, or never. */
  collapsible?: "icon" | "offcanvas" | "none"
  side?: "left" | "right"
  /** Accessible name of the navigation landmark and mobile sheet. */
  "aria-label"?: string
}

/**
 * The app sidebar. Place inside SidebarProvider before SidebarInset; compose SidebarHeader, SidebarContent, SidebarFooter.
 * Below md it renders as an accessible off-canvas sheet (React Aria Modal) opened by SidebarTrigger.
 */
export function Sidebar({
  variant = "sidebar",
  collapsible = "offcanvas",
  side = "left",
  className,
  children,
  "aria-label": ariaLabel = "Sidebar",
  ...props
}: SidebarProps) {
  const { state, isMobile, openMobile, setOpenMobile } = useSidebar()

  if (collapsible === "none") {
    return (
      <div
        data-slot="sidebar"
        data-state="expanded"
        data-variant={variant}
        data-side={side}
        className={cn("group/sidebar peer flex h-full w-(--sidebar-width) shrink-0 flex-col bg-sidebar text-sidebar-foreground", side === "left" ? "border-r" : "border-l", "border-sidebar-border", className)}
        {...props}
      >
        <nav aria-label={ariaLabel} className="flex min-h-0 flex-1 flex-col">{children}</nav>
      </div>
    )
  }

  if (isMobile) {
    return (
      <ModalOverlay
        isOpen={openMobile}
        onOpenChange={setOpenMobile}
        isDismissable
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] data-[entering]:animate-fade-in data-[exiting]:animate-fade-out"
      >
        <Modal
          style={{ "--sidebar-width": SIDEBAR_WIDTH_MOBILE } as React.CSSProperties}
          className={cn(
            "fixed inset-y-0 flex w-(--sidebar-width) max-w-[85vw] flex-col bg-sidebar text-sidebar-foreground shadow-xl outline-none",
            side === "left"
              ? "left-0 border-r data-[entering]:animate-slide-in-left data-[exiting]:animate-slide-out-left"
              : "right-0 border-l data-[entering]:animate-slide-in-right data-[exiting]:animate-slide-out-right",
            "border-sidebar-border",
          )}
        >
          <AriaDialog aria-label={ariaLabel} className="h-full outline-none">
            <div data-slot="sidebar" data-mobile="true" data-state="expanded" data-variant="sidebar" data-side={side} className={cn("group/sidebar flex h-full flex-col", className)}>
              <nav aria-label={ariaLabel} className="flex min-h-0 flex-1 flex-col">{children}</nav>
            </div>
          </AriaDialog>
        </Modal>
      </ModalOverlay>
    )
  }

  const padded = variant === "floating" || variant === "inset"
  return (
    <div
      data-slot="sidebar"
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      className={cn(
        "group/sidebar peer relative hidden h-full shrink-0 overflow-hidden text-sidebar-foreground transition-[width] duration-300 ease-out-expo md:block",
        "w-(--sidebar-width) data-[collapsible=offcanvas]:w-0",
        padded ? "data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+1rem)]" : "data-[collapsible=icon]:w-(--sidebar-width-icon)",
        side === "right" && "order-last",
      )}
    >
      <div
        className={cn(
          "absolute inset-y-0 flex w-(--sidebar-width) transition-[translate,width] duration-300 ease-out-expo",
          side === "left" ? "left-0" : "right-0",
          variant === "floating" && "p-2",
          variant === "inset" && (side === "left" ? "py-2 pl-2" : "py-2 pr-2"),
          padded
            ? "group-data-[collapsible=icon]/sidebar:w-[calc(var(--sidebar-width-icon)+1rem)] group-data-[collapsible=icon]/sidebar:px-2"
            : "group-data-[collapsible=icon]/sidebar:w-(--sidebar-width-icon)",
          side === "left" ? "group-data-[collapsible=offcanvas]/sidebar:-translate-x-full" : "group-data-[collapsible=offcanvas]/sidebar:translate-x-full",
        )}
      >
        <nav
          aria-label={ariaLabel}
          data-slot="sidebar-inner"
          className={cn(
            "relative flex min-w-0 flex-1 flex-col bg-sidebar",
            variant === "sidebar" && (side === "left" ? "border-r border-sidebar-border" : "border-l border-sidebar-border"),
            variant === "floating" && "rounded-xl border border-sidebar-border shadow-sm",
            className,
          )}
          {...props}
        >
          {children}
        </nav>
      </div>
    </div>
  )
}

/** A thin invisible strip on the sidebar's edge that toggles it on click. Place inside Sidebar, after the content. */
export function SidebarRail({ className }: { className?: string }) {
  const { toggleSidebar, state } = useSidebar()
  return (
    <button
      type="button"
      aria-label={state === "expanded" ? "Collapse sidebar" : "Expand sidebar"}
      tabIndex={-1}
      onClick={toggleSidebar}
      title="Toggle sidebar (⌘B)"
      className={cn(
        "absolute inset-y-0 right-0 z-20 hidden w-3 cursor-ew-resize md:block",
        "after:absolute after:inset-y-0 after:right-0 after:w-px after:transition-colors hover:after:bg-sidebar-ring",
        "group-data-[mobile=true]/sidebar:hidden",
        className,
      )}
    />
  )
}

/* ------------------------------------------------------------------------------------------------
 * Structure
 * ----------------------------------------------------------------------------------------------*/

/** The main area next to the sidebar. Scrolls independently. With variant="inset" it becomes a raised rounded card. */
export function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto bg-background",
        "md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:border md:peer-data-[variant=inset]:shadow-sm",
        "md:peer-data-[variant=inset]:peer-data-[collapsible=offcanvas]:ml-2",
        className,
      )}
      {...props}
    />
  )
}

export interface SidebarTriggerProps extends Omit<AriaButtonProps, "children"> {
  children?: React.ReactNode
}

/** Icon button that collapses/expands the sidebar on desktop and opens the sheet on mobile. Put it in your top bar. */
export function SidebarTrigger({ className, onPress, children, ...props }: SidebarTriggerProps) {
  const { toggleSidebar, state, isMobile, openMobile } = useSidebar()
  const expanded = isMobile ? openMobile : state === "expanded"
  return (
    <AriaButton
      data-slot="sidebar-trigger"
      aria-label={expanded ? "Close sidebar" : "Open sidebar"}
      aria-expanded={expanded}
      {...props}
      onPress={(e) => {
        onPress?.(e)
        toggleSidebar()
      }}
      className={composeRenderProps(className, (c) =>
        cn(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors",
          "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
          "[&_svg]:size-4",
          c,
        ),
      )}
    >
      {children ?? <PanelLeft aria-hidden />}
    </AriaButton>
  )
}

/** Top section of the sidebar (workspace switcher, logo, search). Does not scroll. */
export function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-header" className={cn("flex flex-col gap-2 p-2", className)} {...props} />
}

/** Bottom section of the sidebar (user menu, upgrade card). Does not scroll. */
export function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" className={cn("mt-auto flex flex-col gap-2 p-2", className)} {...props} />
}

/** The scrollable middle of the sidebar. Holds SidebarGroups. */
export function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden [scrollbar-width:thin] [scrollbar-color:var(--color-sidebar-border)_transparent]",
        "group-data-[collapsible=icon]/sidebar:overflow-hidden",
        className,
      )}
      {...props}
    />
  )
}

/** A horizontal rule between sidebar sections. */
export function SidebarSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="separator" data-slot="sidebar-separator" className={cn("mx-2 my-1 h-px shrink-0 bg-sidebar-border", className)} {...props} />
}

/** A labelled section of navigation. Contains SidebarGroupLabel, optional SidebarGroupAction, and a SidebarMenu. */
export function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="group" data-slot="sidebar-group" className={cn("relative flex w-full min-w-0 flex-col p-2", className)} {...props} />
}

/** Small muted heading for a SidebarGroup. Fades out when the sidebar collapses to icons. */
export function SidebarGroupLabel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-label"
      className={cn(
        "flex h-8 shrink-0 items-center gap-2 rounded-md px-2 text-xs font-medium text-sidebar-foreground/60 transition-[margin,opacity] duration-300 ease-out-expo [&_svg]:size-4 [&_svg]:shrink-0",
        "group-data-[collapsible=icon]/sidebar:-mt-8 group-data-[collapsible=icon]/sidebar:opacity-0 group-data-[collapsible=icon]/sidebar:pointer-events-none",
        className,
      )}
      {...props}
    />
  )
}

/** Small icon button aligned to the right of a SidebarGroupLabel (e.g. "+ New project"). Requires an aria-label. */
export function SidebarGroupAction({ className, ...props }: AriaButtonProps) {
  return (
    <AriaButton
      data-slot="sidebar-group-action"
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "absolute right-3 top-3.5 flex size-5 items-center justify-center rounded-md text-sidebar-foreground/60 outline-none transition-colors",
          "data-[hovered]:bg-sidebar-accent data-[hovered]:text-sidebar-accent-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-sidebar-ring",
          "[&_svg]:size-4 group-data-[collapsible=icon]/sidebar:hidden",
          c,
        ),
      )}
    />
  )
}

/** A list of navigation items. Children are SidebarMenuItem elements. */
export function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="sidebar-menu" className={cn("flex w-full min-w-0 flex-col gap-0.5", className)} {...props} />
}

/** One row of a SidebarMenu. Wraps a SidebarMenuButton (and optionally a SidebarMenuAction). */
export function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" className={cn("group/menu-item relative", className)} {...props} />
}

export const sidebarMenuButtonVariants = cva(
  [
    "peer/menu-button relative flex w-full cursor-default items-center gap-2 overflow-hidden rounded-md px-2 text-left text-sm text-sidebar-foreground/80 outline-none",
    "transition-[width,height,padding,background-color,color] duration-200",
    "data-[hovered]:bg-sidebar-accent data-[hovered]:text-sidebar-accent-foreground data-[pressed]:bg-sidebar-accent",
    "data-[focus-visible]:ring-2 data-[focus-visible]:ring-sidebar-ring",
    "data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground",
    "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    "[&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-foreground/60 data-[active=true]:[&>svg]:text-sidebar-primary",
    "group-data-[collapsible=icon]/sidebar:size-8! group-data-[collapsible=icon]/sidebar:p-2!",
  ],
  {
    variants: {
      size: {
        sm: "h-7 text-xs",
        md: "h-8",
        lg: "h-12 gap-2.5 group-data-[collapsible=icon]/sidebar:p-0!",
      },
    },
    defaultVariants: { size: "md" },
  },
)

export interface SidebarMenuButtonProps extends Omit<AriaButtonProps, "children" | "className">, VariantProps<typeof sidebarMenuButtonVariants> {
  children?: React.ReactNode
  className?: string
  /** Navigates instead of acting: renders a React Aria Link. */
  href?: string
  target?: string
  /** Marks the current page (aria-current="page" for links) and highlights the row. */
  isActive?: boolean
  /** Leading icon element, e.g. \`<Inbox />\`. Stays visible when collapsed to icons. */
  icon?: React.ReactNode
  /** Trailing count or badge. Numbers render as a quiet pill. Hidden when collapsed. */
  badge?: React.ReactNode
  /** Tooltip shown when the sidebar is collapsed to icons. Defaults to the text children. */
  tooltip?: string
}

/**
 * The clickable row inside SidebarMenuItem. Pass \`href\` for navigation (Link) or \`onPress\` for actions.
 * \`isActive\` highlights it, \`icon\` + \`badge\` decorate it, and a tooltip appears automatically when collapsed.
 */
export function SidebarMenuButton({ href, target, isActive, icon, badge, tooltip, size, className, children, onPress, ...props }: SidebarMenuButtonProps) {
  const { state, isMobile, setOpenMobile } = useSidebar()
  const label = tooltip ?? (typeof children === "string" ? children : undefined)
  const cls = cn(sidebarMenuButtonVariants({ size }), className)
  const content = (
    <>
      {icon}
      {typeof children === "string" ? <span className="flex-1 truncate">{children}</span> : children}
      {badge != null ? <SidebarMenuBadge>{badge}</SidebarMenuBadge> : null}
    </>
  )
  const handlePress: AriaButtonProps["onPress"] = (e) => {
    onPress?.(e)
    if (isMobile && href) setOpenMobile(false)
  }
  const el = href ? (
    <AriaLink
      href={href}
      target={target}
      data-slot="sidebar-menu-button"
      data-active={isActive || undefined}
      aria-current={isActive ? "page" : undefined}
      aria-label={props["aria-label"]}
      onPress={handlePress}
      isDisabled={props.isDisabled}
      className={cls}
    >
      {content}
    </AriaLink>
  ) : (
    <AriaButton {...props} data-slot="sidebar-menu-button" data-active={isActive || undefined} onPress={handlePress} className={cls}>
      {content}
    </AriaButton>
  )
  if (!label) return el
  return (
    <TooltipTrigger delay={300} closeDelay={0} isDisabled={state !== "collapsed" || isMobile}>
      {el}
      <Tooltip placement="right" offset={10} className={sidebarTooltipStyles}>
        {label}
      </Tooltip>
    </TooltipTrigger>
  )
}

const sidebarTooltipStyles = cn(
  "rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background shadow-md",
  "data-[entering]:animate-fade-in data-[exiting]:animate-fade-out",
)

/** A count or short label at the end of a menu row. Usually set via SidebarMenuButton's \`badge\` prop. */
export function SidebarMenuBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="sidebar-menu-badge"
      className={cn(
        "ml-auto flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-medium tabular-nums text-sidebar-foreground/60",
        "group-data-[collapsible=icon]/sidebar:hidden",
        className,
      )}
      {...props}
    />
  )
}

/** A small icon button revealed on hover at the right of a menu row (e.g. "More"). Needs an aria-label. */
export function SidebarMenuAction({ className, showOnHover = true, ...props }: AriaButtonProps & { showOnHover?: boolean }) {
  return (
    <AriaButton
      data-slot="sidebar-menu-action"
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "absolute right-1 top-1.5 flex size-5 items-center justify-center rounded-md text-sidebar-foreground/60 outline-none transition-[opacity,background-color]",
          "data-[hovered]:bg-sidebar-border/60 data-[hovered]:text-sidebar-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-sidebar-ring",
          "[&_svg]:size-4 group-data-[collapsible=icon]/sidebar:hidden",
          showOnHover && "md:opacity-0 md:group-hover/menu-item:opacity-100 md:group-focus-within/menu-item:opacity-100 data-[pressed]:opacity-100",
          c,
        ),
      )}
    />
  )
}

/* ------------------------------------------------------------------------------------------------
 * Nested (collapsible) menus
 * ----------------------------------------------------------------------------------------------*/

export interface SidebarMenuSubProps extends Omit<DisclosureProps, "children" | "className"> {
  /** Text of the parent row. */
  label: string
  /** Leading icon of the parent row. */
  icon?: React.ReactNode
  /** Highlights the parent row (e.g. when a child is the current page). */
  isActive?: boolean
  /** Trailing badge on the parent row. */
  badge?: React.ReactNode
  /** SidebarMenuSubItem elements. */
  children: React.ReactNode
  className?: string
}

/**
 * A menu row that expands to reveal nested links (React Aria Disclosure, animated height).
 * Use directly inside SidebarMenu; children are SidebarMenuSubItem > SidebarMenuSubButton. Hidden when collapsed to icons.
 */
export function SidebarMenuSub({ label, icon, isActive, badge, children, className, ...props }: SidebarMenuSubProps) {
  const { state, isMobile, setOpen } = useSidebar()
  const collapsed = state === "collapsed" && !isMobile
  return (
    <li data-slot="sidebar-menu-sub" className={cn("group/menu-item relative", className)}>
      <Disclosure {...props} className="group/sub">
        <TooltipTrigger delay={300} closeDelay={0} isDisabled={!collapsed}>
        <AriaButton
          slot="trigger"
          data-active={isActive || undefined}
          onPress={() => { if (collapsed) setOpen(true) }}
          className={cn(sidebarMenuButtonVariants({ size: "md" }))}
        >
          {icon}
          <span className="flex-1 truncate">{label}</span>
          {badge != null ? <SidebarMenuBadge className="ml-0">{badge}</SidebarMenuBadge> : null}
          <ChevronRight
            aria-hidden
            className="size-4! shrink-0 text-sidebar-foreground/50 transition-transform duration-200 group-data-[expanded]/sub:rotate-90 group-data-[collapsible=icon]/sidebar:hidden"
          />
        </AriaButton>
          <Tooltip placement="right" offset={10} className={sidebarTooltipStyles}>{label}</Tooltip>
        </TooltipTrigger>
        <DisclosurePanel className="h-(--disclosure-panel-height) overflow-clip transition-[height] duration-300 ease-out-expo group-data-[collapsible=icon]/sidebar:hidden">
          <ul className="ml-3.5 flex min-w-0 flex-col gap-0.5 border-l border-sidebar-border py-0.5 pl-2.5">{children}</ul>
        </DisclosurePanel>
      </Disclosure>
    </li>
  )
}

/** A row inside SidebarMenuSub. */
export function SidebarMenuSubItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-sub-item" className={cn("relative", className)} {...props} />
}

export interface SidebarMenuSubButtonProps extends Omit<SidebarMenuButtonProps, "size" | "tooltip" | "icon"> {
  /** Optional leading element, e.g. a coloured dot. */
  icon?: React.ReactNode
}

/** A nested link inside SidebarMenuSubItem. Same props as SidebarMenuButton, rendered smaller. */
export function SidebarMenuSubButton({ className, ...props }: SidebarMenuSubButtonProps) {
  return <SidebarMenuButton size="sm" className={cn("h-7 text-[13px] text-sidebar-foreground/70 data-[active=true]:font-medium", className)} {...props} />
}
`;export{e as default};