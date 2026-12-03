var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  Menu,
  MenuItem,
  MenuSection,
  MenuTrigger,
  Header,
  Separator as AriaSeparator,
  Keyboard,
  type Key,
  type Selection,
} from "react-aria-components"
import { Check, ChevronsUpDown, Plus, Settings, UserPlus } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { PopoverSurface } from "@/components/ui/popover"
import { itemStyles } from "@/components/ui/list-box"
import { Badge } from "@/components/ui/badge"
import { colorFor, initials } from "@/components/ui/avatar"

export interface Workspace {
  id: string
  name: string
  /** Plan label shown as a badge, e.g. "Pro", "Free", "Enterprise". */
  plan?: string
  /** Secondary line, e.g. "12 members" or the domain. */
  description?: string
  /** Logo URL or element. Falls back to coloured initials. */
  logo?: string | React.ReactNode
}

export interface WorkspaceSwitcherProps {
  workspaces: Workspace[]
  /** Id of the current workspace. */
  value: string
  onChange: (id: string) => void
  /** Show "Create workspace" and call this when chosen. */
  onCreate?: () => void
  /** Show "Invite members" and call this when chosen. */
  onInvite?: () => void
  /** Show "Workspace settings" and call this when chosen. */
  onSettings?: () => void
  /** "default": full trigger with name and plan. "compact": logo only (collapsed sidebars, nav rails). */
  size?: "default" | "compact"
  /** "ghost" blends into sidebars; "outline" for page headers. Default "ghost". */
  variant?: "ghost" | "outline"
  /** Bind ⌘1–⌘9 (Ctrl on Windows) to switch to the first nine workspaces, and show the hints. Default false. */
  shortcuts?: boolean
  className?: string
}

const planTone = (plan?: string) => {
  const p = plan?.toLowerCase() ?? ""
  if (p.includes("enterprise")) return "gradient" as const
  if (p.includes("pro") || p.includes("business") || p.includes("team")) return "soft" as const
  return "secondary" as const
}

/** Square workspace logo with coloured initials fallback. */
export function WorkspaceLogo({ workspace, size = "md", className }: { workspace: Workspace; size?: "sm" | "md" | "lg"; className?: string }) {
  const dims = size === "sm" ? "size-6 rounded-md text-[10px]" : size === "lg" ? "size-10 rounded-xl text-sm" : "size-8 rounded-lg text-xs"
  if (workspace.logo && typeof workspace.logo !== "string") return <span className={cn("flex shrink-0 items-center justify-center overflow-hidden", dims, className)}>{workspace.logo}</span>
  if (typeof workspace.logo === "string") return <img src={workspace.logo} alt="" className={cn("shrink-0 object-cover", dims, className)} />
  return (
    <span aria-hidden className={cn("flex shrink-0 items-center justify-center font-semibold", dims, className)} style={colorFor(workspace.name)}>
      {initials(workspace.name)}
    </span>
  )
}

/**
 * Team / organisation switcher: a trigger showing the current workspace that opens a menu of workspaces with plan badges,
 * ⌘1–9 hints, and optional create / invite / settings actions. Fully keyboard accessible (React Aria Menu).
 */
export function WorkspaceSwitcher({ workspaces, value, onChange, onCreate, onInvite, onSettings, size = "default", variant = "ghost", shortcuts = false, className }: WorkspaceSwitcherProps) {
  React.useEffect(() => {
    if (!shortcuts) return
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return
      const n = Number(e.key)
      const w = Number.isInteger(n) && n >= 1 && n <= 9 ? workspaces[n - 1] : undefined
      if (w) {
        e.preventDefault()
        onChange(w.id)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [shortcuts, workspaces, onChange])
  const current = workspaces.find((w) => w.id === value) ?? workspaces[0]
  if (!current) return null
  const compact = size === "compact"
  const onAction = (key: Key) => {
    if (key === "__create") onCreate?.()
    else if (key === "__invite") onInvite?.()
    else if (key === "__settings") onSettings?.()
  }
  return (
    <MenuTrigger>
      <AriaButton
        aria-label={\`Current workspace: \${current.name}. Switch workspace\`}
        className={cn(
          "group flex items-center gap-2.5 rounded-lg text-left outline-none transition-colors",
          "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring data-[pressed]:bg-accent",
          compact ? "p-1" : "h-12 w-full min-w-0 px-2",
          variant === "outline" ? "border bg-background shadow-xs data-[hovered]:bg-accent" : "data-[hovered]:bg-accent",
          className,
        )}
      >
        <WorkspaceLogo workspace={current} />
        {!compact ? (
          <>
            <span className="grid min-w-0 flex-1 leading-tight">
              <span className="truncate text-sm font-semibold">{current.name}</span>
              <span className="truncate text-xs text-muted-foreground">{[current.plan, current.description].filter(Boolean).join(" · ")}</span>
            </span>
            <ChevronsUpDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-colors group-data-[hovered]:text-foreground" />
          </>
        ) : null}
      </AriaButton>
      <PopoverSurface placement={compact ? "right top" : "bottom start"} className="w-72">
        <Menu className="max-h-[inherit] overflow-auto p-1 outline-none" onAction={onAction}>
          <MenuSection
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[current.id]}
            onSelectionChange={(keys: Selection) => {
              if (keys === "all") return
              const k = [...keys][0]
              if (k != null) onChange(String(k))
            }}
          >
            <Header className="px-2 pb-1.5 pt-2 text-xs font-medium text-muted-foreground">Workspaces</Header>
            {workspaces.map((w, i) => (
              <MenuItem key={w.id} id={w.id} textValue={w.name} className={cn(itemStyles, "gap-2.5 py-2 [&_svg]:text-primary")}>
                {({ isSelected }) => (
                  <>
                    <WorkspaceLogo workspace={w} size="sm" />
                    <span className="grid min-w-0 flex-1 leading-tight">
                      <span className="truncate font-medium">{w.name}</span>
                      {w.description ? <span className="truncate text-xs text-muted-foreground">{w.description}</span> : null}
                    </span>
                    {w.plan ? <Badge size="sm" variant={planTone(w.plan)}>{w.plan}</Badge> : null}
                    <span className="flex w-7 shrink-0 justify-end">
                      {isSelected ? <Check aria-hidden /> : shortcuts && i < 9 ? <Keyboard className="font-mono text-[10px] text-muted-foreground">⌘{i + 1}</Keyboard> : null}
                    </span>
                  </>
                )}
              </MenuItem>
            ))}
          </MenuSection>
          {onCreate || onInvite || onSettings ? <AriaSeparator className="-mx-1 my-1 h-px bg-border" /> : null}
          {onInvite || onSettings || onCreate ? (
            <MenuSection>
              {onInvite ? (
                <MenuItem id="__invite" textValue="Invite members" className={itemStyles}>
                  <UserPlus aria-hidden /> Invite members
                </MenuItem>
              ) : null}
              {onSettings ? (
                <MenuItem id="__settings" textValue="Workspace settings" className={itemStyles}>
                  <Settings aria-hidden /> Workspace settings
                </MenuItem>
              ) : null}
              {onCreate ? (
                <MenuItem id="__create" textValue="Create workspace" className={itemStyles}>
                  <span className="flex size-6 items-center justify-center rounded-md border border-dashed border-muted-foreground/40">
                    <Plus aria-hidden className="size-3.5!" />
                  </span>
                  Create workspace
                </MenuItem>
              ) : null}
            </MenuSection>
          ) : null}
        </Menu>
      </PopoverSurface>
    </MenuTrigger>
  )
}
`;export{e as default};