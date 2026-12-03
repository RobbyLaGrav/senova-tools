var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const buttonGroupVariants = cva(
  [
    "isolate inline-flex w-fit items-stretch",
    "[&>*]:data-[hovered]:z-[1] [&>*]:data-[focus-visible]:z-10 [&>*]:data-[focused]:z-10 [&>*]:data-[focus-within]:z-10",
    "[&>*]:data-[pressed]:scale-100",
  ],
  {
    variants: {
      orientation: {
        horizontal: [
          "flex-row",
          "[&>*:not(:first-child)]:rounded-s-none [&>*:not(:last-child)]:rounded-e-none",
          "[&>*:not(:first-child)]:-ms-px",
        ],
        vertical: [
          "flex-col",
          "[&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none",
          "[&>*:not(:first-child)]:-mt-px",
        ],
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
)

export interface ButtonGroupProps extends React.ComponentProps<"div">, VariantProps<typeof buttonGroupVariants> {
  /** Accessible name for the group, e.g. "Text formatting". */
  "aria-label"?: string
}

/**
 * Visually attaches related buttons (or inputs, selects) into one control. Children keep their own behaviour.
 * Works best with \`outline\` buttons; for solid buttons add a ButtonGroupSeparator between them.
 */
export function ButtonGroup({ className, orientation = "horizontal", ...props }: ButtonGroupProps) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      aria-orientation={orientation ?? undefined}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

/** A static text or icon segment inside a ButtonGroup, e.g. a label or unit. */
export function ButtonGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="button-group-text"
      className={cn(
        "inline-flex items-center gap-2 rounded-lg border border-input bg-muted px-3 text-sm font-medium text-muted-foreground shadow-xs [&_svg]:size-4",
        className,
      )}
      {...props}
    />
  )
}

/** A thin divider between solid buttons in a ButtonGroup. Tuned for primary buttons; pass \`className="bg-border"\` for secondary ones. */
export function ButtonGroupSeparator({ className, orientation = "vertical", ...props }: React.ComponentProps<"div"> & { orientation?: "horizontal" | "vertical" }) {
  return (
    <div
      role="none"
      data-slot="button-group-separator"
      className={cn(
        "relative z-20 !m-0 shrink-0 self-stretch bg-primary-foreground/30",
        orientation === "vertical" ? "w-px" : "h-px",
        className,
      )}
      {...props}
    />
  )
}
`;export{e as default};