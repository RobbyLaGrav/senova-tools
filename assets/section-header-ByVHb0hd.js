var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const sectionHeaderVariants = cva("flex flex-col", {
  variants: {
    align: { left: "items-start text-left", center: "mx-auto items-center text-center" },
    size: { sm: "max-w-xl gap-2", md: "max-w-2xl gap-3", lg: "max-w-3xl gap-4" },
  },
  defaultVariants: { align: "center", size: "md" },
})

const titleSize = { sm: "text-2xl sm:text-3xl", md: "text-3xl sm:text-4xl", lg: "text-4xl sm:text-5xl" }
const displaySize = { sm: "text-3xl sm:text-4xl", md: "text-4xl sm:text-5xl", lg: "text-5xl sm:text-6xl" }
const descSize = { sm: "text-sm sm:text-base", md: "text-base sm:text-lg", lg: "text-lg sm:text-xl" }

export interface SectionHeaderProps extends Omit<React.ComponentProps<"div">, "title">, VariantProps<typeof sectionHeaderVariants> {
  /** Small label above the title, e.g. "Pricing". Strings render as a pill. */
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Buttons or links under the description. */
  actions?: React.ReactNode
  /** Heading level for the title. Default 2. */
  level?: 1 | 2 | 3
  /** "sans" (default) or "display" for the serif editorial face. */
  font?: "sans" | "display"
  /** Eyebrow style: a soft pill, plain primary text, or brand gradient text. */
  eyebrowStyle?: "pill" | "text" | "gradient"
}

/**
 * The heading block that opens a marketing section: eyebrow, title, description and optional actions.
 * \`align\` center or left; \`size\` sm/md/lg; wrap words in <span className="text-gradient"> style spans for emphasis.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  actions,
  level = 2,
  font = "sans",
  eyebrowStyle = "pill",
  align,
  size,
  className,
  ...props
}: SectionHeaderProps) {
  const H = \`h\${level}\` as "h1" | "h2" | "h3"
  const s = size ?? "md"
  return (
    <div data-slot="section-header" className={cn(sectionHeaderVariants({ align, size }), className)} {...props}>
      {eyebrow ? (
        <div
          className={cn(
            "text-sm font-medium",
            eyebrowStyle === "pill" && "inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-3 py-1 text-xs text-primary [&_svg]:size-3.5",
            eyebrowStyle === "text" && "text-primary",
            eyebrowStyle === "gradient" && "bg-gradient-to-r from-brand-from to-brand-to bg-clip-text font-semibold uppercase tracking-wider text-transparent text-xs",
          )}
        >
          {eyebrow}
        </div>
      ) : null}
      <H
        className={cn(
          "text-balance text-foreground",
          font === "display" ? "font-display font-normal tracking-tight" : "font-semibold tracking-tight",
          font === "display" ? displaySize[s] : titleSize[s],
        )}
      >
        {title}
      </H>
      {description ? <p className={cn("text-pretty text-muted-foreground", descSize[s])}>{description}</p> : null}
      {actions ? <div className={cn("mt-3 flex flex-wrap gap-3", (align ?? "center") === "center" && "justify-center")}>{actions}</div> : null}
    </div>
  )
}
`;export{e as default};