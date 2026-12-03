var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

export const proseVariants = cva(
  [
    "max-w-[68ch] text-pretty text-foreground/90",
    // flow
    "[&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
    // headings
    "[&_:is(h1,h2,h3,h4,h5,h6)]:scroll-m-20 [&_:is(h1,h2,h3,h4,h5,h6)]:text-balance [&_:is(h1,h2,h3,h4,h5,h6)]:font-semibold [&_:is(h1,h2,h3,h4,h5,h6)]:tracking-tight [&_:is(h1,h2,h3,h4,h5,h6)]:text-foreground",
    "[&_h1]:mb-[0.6em] [&_h1]:mt-0 [&_h1]:text-[2.25em] [&_h1]:leading-[1.1]",
    "[&_h2]:mb-[0.6em] [&_h2]:mt-[1.8em] [&_h2]:border-b [&_h2]:pb-[0.3em] [&_h2]:text-[1.5em] [&_h2]:leading-tight",
    "[&_h3]:mb-[0.5em] [&_h3]:mt-[1.6em] [&_h3]:text-[1.25em] [&_h3]:leading-snug",
    "[&_h4]:mb-[0.5em] [&_h4]:mt-[1.5em] [&_h4]:text-[1.05em]",
    // paragraphs
    "[&_p]:my-[1.1em] [&_p]:leading-[1.75]",
    "[&_strong]:font-semibold [&_strong]:text-foreground [&_em]:italic",
    // links
    "[&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:decoration-primary/35 [&_a]:decoration-1 [&_a]:underline-offset-[3px] [&_a]:transition-colors hover:[&_a]:decoration-primary",
    // lists
    "[&_:is(ul,ol)]:my-[1.1em] [&_:is(ul,ol)]:pl-[1.5em] [&_ul]:list-disc [&_ol]:list-decimal [&_li]:my-[0.4em] [&_li]:pl-[0.25em] [&_li]:leading-[1.7]",
    "[&_li]:marker:text-muted-foreground [&_ol>li]:marker:font-medium [&_:is(ul,ol)_:is(ul,ol)]:my-[0.4em]",
    // inline code
    "[&_:not(pre)>code]:rounded-md [&_:not(pre)>code]:border [&_:not(pre)>code]:border-border/70 [&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:px-[0.35em] [&_:not(pre)>code]:py-[0.1em] [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.86em] [&_:not(pre)>code]:font-medium [&_:not(pre)>code]:text-foreground",
    // code blocks
    "[&_pre]:my-[1.4em] [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border [&_pre]:bg-muted/50 [&_pre]:px-[1.1em] [&_pre]:py-[0.9em] [&_pre]:text-[0.86em] [&_pre]:leading-relaxed",
    "[&_pre_code]:font-mono [&_pre_code]:text-foreground",
    // blockquote
    "[&_blockquote]:my-[1.4em] [&_blockquote]:border-l-2 [&_blockquote]:border-primary/60 [&_blockquote]:pl-[1.1em] [&_blockquote]:italic [&_blockquote]:text-muted-foreground [&_blockquote_p]:my-[0.5em]",
    // tables
    "[&_table]:my-[1.6em] [&_table]:w-full [&_table]:border-collapse [&_table]:text-[0.92em]",
    "[&_thead]:border-b [&_th]:px-[0.75em] [&_th]:py-[0.55em] [&_th]:text-left [&_th]:font-semibold [&_th]:text-foreground",
    "[&_td]:border-b [&_td]:border-border/60 [&_td]:px-[0.75em] [&_td]:py-[0.55em] [&_td]:align-top [&_tbody_tr:last-child_td]:border-b-0",
    // media
    "[&_img]:my-[1.6em] [&_img]:rounded-xl [&_img]:border [&_:is(img,video)]:max-w-full",
    "[&_figure]:my-[1.6em] [&_figcaption]:mt-[0.6em] [&_figcaption]:text-center [&_figcaption]:text-[0.85em] [&_figcaption]:text-muted-foreground",
    // misc
    "[&_hr]:my-[2.2em] [&_hr]:border-border",
    "[&_kbd]:rounded [&_kbd]:border [&_kbd]:border-b-2 [&_kbd]:bg-muted [&_kbd]:px-[0.35em] [&_kbd]:font-mono [&_kbd]:text-[0.8em]",
    "[&_mark]:rounded-sm [&_mark]:bg-warning/30 [&_mark]:px-[0.15em] [&_mark]:text-foreground",
  ],
  {
    variants: {
      size: {
        sm: "text-sm",
        md: "text-[15px]",
        lg: "text-[17px]",
      },
    },
    defaultVariants: { size: "md" },
  },
)

export interface ProseProps extends React.ComponentProps<"div">, VariantProps<typeof proseVariants> {
  /** Remove the reading-width cap (68ch). */
  fluid?: boolean
}

/**
 * Styles arbitrary rich HTML or rendered markdown: headings, lists, links, code, blockquotes, tables, images.
 * Wrap CMS or markdown output in it; spacing scales with \`size\`. Use the Typography components for hand-built UI.
 */
export function Prose({ className, size, fluid, ...props }: ProseProps) {
  return <div data-slot="prose" className={cn(proseVariants({ size }), fluid && "max-w-none", className)} {...props} />
}
`;export{e as default};