var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const containerVariants = cva("mx-auto w-full", {
  variants: {
    size: {
      sm: "max-w-2xl",
      md: "max-w-4xl",
      lg: "max-w-6xl",
      xl: "max-w-7xl",
      "2xl": "max-w-[96rem]",
      prose: "max-w-[68ch]",
      full: "max-w-none",
    },
    padding: {
      none: "",
      sm: "px-4",
      md: "px-4 sm:px-6 lg:px-8",
      lg: "px-6 sm:px-10 lg:px-16",
    },
  },
  defaultVariants: { size: "xl", padding: "md" },
})

export interface ContainerProps extends React.HTMLAttributes<HTMLElement>, VariantProps<typeof containerVariants> {
  /** Element to render. Default "div". */
  as?: "div" | "section" | "main" | "header" | "footer" | "article" | "nav" | "aside"
  ref?: React.Ref<HTMLElement>
}

/**
 * Centres content with a responsive max width and side gutters. Wrap each page section's content in one.
 * Sizes: sm 672px · md 896px · lg 1152px · xl 1280px (default) · 2xl 1536px · prose 68ch · full.
 */
export function Container({ as: Comp = "div", size, padding, className, ...props }: ContainerProps) {
  return <Comp data-slot="container" className={cn(containerVariants({ size, padding }), className)} {...(props as React.HTMLAttributes<HTMLDivElement>)} />
}
`;export{e as default};