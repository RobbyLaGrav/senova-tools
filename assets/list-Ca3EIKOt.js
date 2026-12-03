var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const listVariants = cva("flex flex-col", {
  variants: {
    variant: {
      plain: "",
      divided: "divide-y",
      card: "divide-y overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs",
      inset: "gap-1",
    },
  },
  defaultVariants: { variant: "card" },
})

const ListVariantContext = React.createContext<NonNullable<VariantProps<typeof listVariants>["variant"]>>("card")

export interface ListProps extends React.ComponentProps<"ul">, VariantProps<typeof listVariants> {
  /** Optional heading rendered above the list (outside the card). */
  heading?: React.ReactNode
}

/** A semantic, non-interactive list of rows. For selectable or keyboard-navigable lists use GridList or ListBox. */
export function List({ variant = "card", heading, className, children, ...props }: ListProps) {
  const list = (
    <ListVariantContext.Provider value={variant ?? "card"}>
      <ul data-slot="list" className={cn(listVariants({ variant }), className)} {...props}>
        {children}
      </ul>
    </ListVariantContext.Provider>
  )
  if (!heading) return list
  return (
    <div className="flex flex-col gap-2">
      <h3 className="px-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">{heading}</h3>
      {list}
    </div>
  )
}

export interface ListItemProps extends Omit<React.ComponentProps<"li">, "title"> {
  /** Avatar, icon tile or image on the left. */
  leading?: React.ReactNode
  title: React.ReactNode
  subtitle?: React.ReactNode
  /** Small text on the right (time, amount, status). */
  meta?: React.ReactNode
  /** Button or menu at the far right. */
  action?: React.ReactNode
}

/** A row: leading visual, title, subtitle, trailing meta and action. Long text truncates. */
export function ListItem({ leading, title, subtitle, meta, action, className, children, ...props }: ListItemProps) {
  const variant = React.useContext(ListVariantContext)
  return (
    <li
      data-slot="list-item"
      className={cn(
        "flex items-center gap-3",
        variant === "card" ? "px-4 py-3" : variant === "inset" ? "rounded-lg px-3 py-2.5 hover:bg-muted/60" : "py-3",
        className,
      )}
      {...props}
    >
      {leading ? <div className="flex shrink-0 items-center">{leading}</div> : null}
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium leading-5">{title}</div>
        {subtitle ? <div className="truncate text-sm leading-5 text-muted-foreground">{subtitle}</div> : null}
        {children}
      </div>
      {meta ? <div className="shrink-0 text-right text-sm tabular-nums text-muted-foreground">{meta}</div> : null}
      {action ? <div className="flex shrink-0 items-center">{action}</div> : null}
    </li>
  )
}

/** A rounded tile for an icon in ListItem's \`leading\` slot. */
export function ListIcon({ className, ...props }: React.ComponentProps<"span">) {
  return <span aria-hidden className={cn("flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-[18px]", className)} {...props} />
}
`;export{e as default};