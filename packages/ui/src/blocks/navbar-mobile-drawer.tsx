// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, Dialog, DialogTrigger, Heading, Modal, ModalOverlay } from "react-aria-components"
import { ArrowUpRight, X } from "@/components/ui/icons"
import { LinkButton } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Navbar: full-screen menu",
  description: "A minimal header whose Menu button opens a full-screen modal menu with oversized, staggered links, contact details and socials.",
  category: "Marketing",
  tags: ["navbar", "mobile menu", "drawer", "full screen", "modal", "hamburger", "agency"],
  agent: "Use for agencies/portfolios, or as the mobile menu of any navbar. Built on React Aria Modal (focus trap, Escape, restores focus). Edit LINKS and CONTACT.",
  height: 520,
} satisfies Meta

const LINKS = [
  { label: "Work", count: "24" },
  { label: "Studio" },
  { label: "Services" },
  { label: "Journal", count: "8" },
  { label: "Contact" },
]

const CONTACT = { email: "studio@kiln.co", phone: "+44 20 7946 0321", address: "12 Arnold Circus, London E2" }

function Burger() {
  return (
    <span aria-hidden className="flex w-5 flex-col gap-1.5">
      <span className="h-0.5 w-full rounded-full bg-current" />
      <span className="h-0.5 w-3/5 rounded-full bg-current transition-all group-data-[hovered]:w-full" />
    </span>
  )
}

export default function NavbarMobileDrawer() {
  return (
    <div className="min-h-[520px] bg-background">
      <header className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-8">
        <a href="#" className="text-xl font-bold tracking-tighter">kiln<span className="text-primary">.</span></a>
        <div className="flex items-center gap-3">
          <LinkButton href="#" variant="outline" size="sm" className="hidden rounded-full sm:inline-flex">Start a project</LinkButton>
          <DialogTrigger>
            <AriaButton className="group flex h-10 items-center gap-3 rounded-full bg-foreground pl-4 pr-3.5 text-sm font-medium text-background outline-none data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
              Menu <Burger />
            </AriaButton>
            <ModalOverlay isDismissable className="fixed inset-0 z-50 bg-black/30 data-[entering]:animate-fade-in data-[exiting]:animate-fade-out">
              <Modal className="fixed inset-0 bg-foreground text-background outline-none data-[entering]:animate-slide-in-top data-[exiting]:animate-fade-out">
                <Dialog aria-label="Site menu" className="flex h-full flex-col overflow-y-auto outline-none">
                  {({ close }) => (
                    <>
                      <div className="mx-auto flex h-20 w-full max-w-7xl shrink-0 items-center justify-between px-4 sm:px-8">
                        <span className="text-xl font-bold tracking-tighter">kiln<span className="text-primary">.</span></span>
                        <AriaButton onPress={close} className="flex h-10 items-center gap-2 rounded-full border border-background/25 px-4 text-sm font-medium outline-none data-[hovered]:bg-background/10 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring">
                          Close <X className="size-4" />
                        </AriaButton>
                      </div>
                      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-12 px-4 pb-10 pt-6 sm:px-8 lg:grid-cols-[1fr_20rem] lg:items-end">
                        <nav aria-label="Main">
                          <Heading slot="title" className="sr-only">Menu</Heading>
                          <ul>
                            {LINKS.map((l, i) => (
                              <li key={l.label} className="animate-rise" style={{ animationDelay: `${80 + i * 60}ms` }}>
                                <a href="#" onClick={close} className="group flex items-start gap-3 py-1 text-5xl font-semibold tracking-tighter outline-none transition-colors hover:text-primary focus-visible:text-primary sm:text-7xl">
                                  {l.label}
                                  {l.count ? <sup className="mt-2 font-mono text-sm font-normal tracking-normal opacity-60">{l.count}</sup> : null}
                                </a>
                              </li>
                            ))}
                          </ul>
                        </nav>
                        <div className="space-y-6 text-sm animate-fade-in" style={{ animationDelay: "350ms" }}>
                          <div>
                            <p className="opacity-50">New business</p>
                            <a href="#" className="mt-1 inline-flex items-center gap-1 text-lg font-medium hover:text-primary">{CONTACT.email} <ArrowUpRight className="size-4" /></a>
                            <p className="mt-1 opacity-80">{CONTACT.phone}</p>
                          </div>
                          <div>
                            <p className="opacity-50">Studio</p>
                            <p className="mt-1 opacity-80">{CONTACT.address}</p>
                          </div>
                          <div className="flex gap-4 border-t border-background/15 pt-6">
                            {["Instagram", "LinkedIn", "Vimeo"].map((s) => <a key={s} href="#" className="opacity-70 hover:opacity-100">{s}</a>)}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </Dialog>
              </Modal>
            </ModalOverlay>
          </DialogTrigger>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-8 sm:pt-16">
        <h1 className="max-w-4xl text-balance text-5xl font-semibold leading-[0.95] tracking-tighter sm:text-7xl lg:text-8xl">
          We make brands people <span className="font-display font-normal italic text-primary">fall for</span>.
        </h1>
        <p className="mt-8 max-w-md text-lg text-muted-foreground">Kiln is an independent design studio for ambitious consumer companies. Booking projects for spring 2027.</p>
      </div>
    </div>
  )
}
