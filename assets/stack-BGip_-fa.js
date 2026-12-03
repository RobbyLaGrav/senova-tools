var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const stackVariants = cva("flex", {
  variants: {
    direction: { row: "flex-row", column: "flex-col", "row-reverse": "flex-row-reverse", "column-reverse": "flex-col-reverse", responsive: "flex-col sm:flex-row" },
    gap: { 0: "gap-0", 1: "gap-1", 2: "gap-2", 3: "gap-3", 4: "gap-4", 5: "gap-5", 6: "gap-6", 8: "gap-8", 10: "gap-10", 12: "gap-12", 16: "gap-16" },
    align: { start: "items-start", center: "items-center", end: "items-end", stretch: "items-stretch", baseline: "items-baseline" },
    justify: { start: "justify-start", center: "justify-center", end: "justify-end", between: "justify-between", around: "justify-around", evenly: "justify-evenly" },
    wrap: { true: "flex-wrap", false: "flex-nowrap" },
  },
  defaultVariants: { direction: "column", gap: 4 },
})

export interface StackProps extends React.ComponentProps<"div">, VariantProps<typeof stackVariants> {
  /** Render as another element. Default "div". */
  as?: "div" | "section" | "ul" | "ol" | "li" | "nav" | "header" | "footer" | "form"
}

/**
 * Flexbox layout primitive. \`direction\` (column by default, or "responsive" = column on mobile, row from sm),
 * \`gap\` on the 4px scale, \`align\`, \`justify\`, \`wrap\`. Use HStack/VStack for the common cases.
 */
export function Stack({ as = "div", direction, gap, align, justify, wrap, className, ...props }: StackProps) {
  const Comp = as as "div"
  return <Comp data-slot="stack" className={cn(stackVariants({ direction, gap, align, justify, wrap }), className)} {...props} />
}

/** Horizontal Stack, vertically centred by default. */
export function HStack({ align = "center", ...props }: Omit<StackProps, "direction">) {
  return <Stack direction="row" align={align} {...props} />
}

/** Vertical Stack. */
export function VStack(props: Omit<StackProps, "direction">) {
  return <Stack direction="column" {...props} />
}

/** Flexible empty space that pushes siblings apart inside a Stack. */
export function Spacer({ className, ...props }: React.ComponentProps<"div">) {
  return <div aria-hidden data-slot="spacer" className={cn("flex-1 self-stretch", className)} {...props} />
}
`;export{e as default};