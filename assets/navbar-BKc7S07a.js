var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Link as AriaLink, Dialog as AriaDialog, DialogTrigger, Modal, ModalOverlay, composeRenderProps, type LinkProps as AriaLinkProps } from "react-aria-components"
import { Menu as MenuIcon, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface NavbarLinkItem {
  label: string
  href: string
  isActive?: boolean
  /** Small badge after the label, e.g. "New". */
  badge?: React.ReactNode
}

export interface NavbarProps extends React.ComponentProps<"header"> {
  /** Brand mark, usually a link to "/" with logo and name. */
  logo: React.ReactNode
  links?: NavbarLinkItem[]
  /** Custom desktop nav (e.g. a MegaMenu) instead of \`links\`. */
  nav?: React.ReactNode
  /** Right side: sign in, primary CTA, avatar. */
  actions?: React.ReactNode
  /** Actions shown at the bottom of the mobile sheet. Defaults to \`actions\`. */
  mobileActions?: React.ReactNode
  /** default: solid with border. floating: centred rounded pill with blur. transparent: no surface (over heroes). */
  variant?: "default" | "floating" | "transparent"
  /** Stick to the top while scrolling. Default true. */
  sticky?: boolean
  /** Max width class for the inner row. Default "max-w-6xl". */
  maxWidth?: string
}

/** A top navigation link with an active state (aria-current="page"). Used by Navbar; usable on its own. */
export function NavbarLink({ isActive, className, ...props }: AriaLinkProps & { isActive?: boolean }) {
  return (
    <AriaLink
      aria-current={isActive ? "page" : undefined}
      {...props}
      className={composeRenderProps(className, (c) =>
        cn(
          "relative inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-muted-foreground outline-none transition-colors",
          "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
          isActive && "text-foreground",
          c,
        ),
      )}
    />
  )
}

/**
 * Responsive top navigation for marketing sites and apps: logo, links with active state, actions, and a mobile menu sheet
 * (React Aria Modal) below md, or when the bar itself is narrower than 42rem. Pass \`links\` or a custom \`nav\` (e.g. MegaMenu).
 */
export function Navbar({ logo, links = [], nav, actions, mobileActions, variant = "default", sticky = true, maxWidth = "max-w-6xl", className, ...props }: NavbarProps) {
  const floating = variant === "floating"
  return (
    <header
      data-slot="navbar"
      className={cn(
        // A container, so the bar also collapses to the menu button when it sits in a narrow column on a wide screen.
        "@container z-40 w-full",
        sticky && "sticky top-0",
        variant === "default" && "border-b bg-background/80 backdrop-blur-lg",
        floating && "px-3 pt-3",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "mx-auto flex h-14 items-center gap-4",
          maxWidth,
          floating ? "rounded-2xl border bg-background/75 pl-4 pr-2 shadow-sm backdrop-blur-lg" : "px-4 sm:px-6",
        )}
      >
        <div className="flex shrink-0 items-center">{logo}</div>
        <nav aria-label="Main" className="hidden flex-1 items-center gap-0.5 md:@2xl:flex">
          {nav ??
            links.map((l) => (
              <NavbarLink key={l.href} href={l.href} isActive={l.isActive} className={variant !== "default" && l.isActive ? "bg-accent" : undefined}>
                {l.label}
                {l.badge ? <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-primary">{l.badge}</span> : null}
                {l.isActive && variant === "default" ? <span aria-hidden className="absolute inset-x-3 -bottom-3 h-0.5 rounded-full bg-foreground" /> : null}
              </NavbarLink>
            ))}
        </nav>
        <div className="ml-auto hidden items-center gap-2 md:@2xl:flex">{actions}</div>
        <div className="ml-auto md:@2xl:hidden">
          <DialogTrigger>
            <AriaButton
              aria-label="Open menu"
              className="flex size-9 items-center justify-center rounded-lg text-foreground outline-none transition-colors data-[hovered]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
            >
              <MenuIcon className="size-5" />
            </AriaButton>
            <ModalOverlay isDismissable className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
              <Modal className="fixed inset-x-0 top-0 max-h-[100dvh] overflow-y-auto rounded-b-2xl border-b bg-background shadow-xl outline-none data-[entering]:animate-slide-in-top data-[exiting]:animate-fade-out">
                <AriaDialog aria-label="Menu" className="outline-none">
                  {({ close }) => (
                    <div className="flex flex-col">
                      <div className="flex h-14 items-center justify-between px-4">
                        {logo}
                        <AriaButton
                          slot="close"
                          aria-label="Close menu"
                          className="flex size-9 items-center justify-center rounded-lg outline-none data-[hovered]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring"
                        >
                          <X className="size-5" />
                        </AriaButton>
                      </div>
                      <nav aria-label="Main" className="flex flex-col px-2 pb-2">
                        {nav && !links.length ? <div className="px-2">{nav}</div> : null}
                        {links.map((l) => (
                          <AriaLink
                            key={l.href}
                            href={l.href}
                            onPress={close}
                            aria-current={l.isActive ? "page" : undefined}
                            className={cn(
                              "flex items-center justify-between rounded-lg px-3 py-3 text-base font-medium outline-none transition-colors",
                              "data-[hovered]:bg-accent data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
                              l.isActive ? "bg-accent text-foreground" : "text-foreground/80",
                            )}
                          >
                            {l.label}
                            {l.badge ? <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">{l.badge}</span> : null}
                          </AriaLink>
                        ))}
                      </nav>
                      {mobileActions ?? actions ? (
                        <div className="flex flex-col gap-2 border-t p-4 [&>*]:w-full">{mobileActions ?? actions}</div>
                      ) : null}
                    </div>
                  )}
                </AriaDialog>
              </Modal>
            </ModalOverlay>
          </DialogTrigger>
        </div>
      </div>
    </header>
  )
}
`;export{e as default};