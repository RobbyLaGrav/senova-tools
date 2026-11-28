// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
// Ported from the Senova Systems site (src/site/hero-cards.tsx: Frame, ChatCard, TasksCard). The site's shadcn
// Progress is inlined (same track and indicator classes); radii are written out so they match the site's scale.

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { Check, SendHorizontal } from "@/components/ui/icons"

import { cn } from "@/lib/utils"

// Small working widgets scattered around the hero. Each one does something when clicked. TasksCard and ChatCard
// tell the Senova UI story: a ship checklist and an agent session.

// Card shell. With a `title` it gets a small app-window bar, so the widgets read as bits of real software rather
// than floating stickers.
export function Frame({ className, title, children }: { className?: string; title?: string; children: React.ReactNode }) {
  if (!title) {
    return (
      <div className={cn("glass-card rounded-[1.125rem] border border-hairline/80 p-4 text-card-foreground", className)}>
        {children}
      </div>
    )
  }
  return (
    <div className="glass-card overflow-hidden rounded-[0.875rem] border border-hairline/80 text-card-foreground">
      <div className="flex items-center gap-1.5 border-b border-hairline bg-muted/50 px-3 py-2">
        <span className="size-2 rounded-full bg-hairline" />
        <span className="size-2 rounded-full bg-hairline" />
        <span className="size-2 rounded-full bg-hairline" />
        <span className="ml-2 font-mono text-[10px] text-muted-foreground">{title}</span>
      </div>
      <div className={cn("p-4", className)}>{children}</div>
    </div>
  )
}

const replies = [
  "Done: scheduling page + calendar from Senova UI.",
  "Added a bookings table from the dashboard blocks.",
  "Dark mode is on. Every theme ships light and dark.",
]

export function ChatCard() {
  const [messages, setMessages] = React.useState([
    { from: "you", text: "Add a booking page?" },
    { from: "us", text: replies[0]! },
  ])
  const [typing, setTyping] = React.useState(false)
  const next = Math.floor(messages.length / 2)

  function send() {
    if (typing) return
    const asks = ["Now a table of bookings?", "Can it do dark mode?", "Add a booking page?"]
    const ask = asks[(next - 1) % asks.length]!
    setMessages((m) => [...m, { from: "you", text: ask }].slice(-3))
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      setMessages((m) => [...m, { from: "us", text: replies[next % replies.length]! }].slice(-3))
    }, 900)
  }

  return (
    <Frame title="agent-session" className="w-64 text-xs">
      <div className="flex h-32 flex-col justify-end gap-2 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_35%)]">
        <AnimatePresence initial={false}>
          {messages.map((message, index) => (
            <motion.div
              key={`${index}-${message.text}`}
              layout
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn(
                "w-fit max-w-[85%] rounded-[1.125rem] px-3 py-2",
                message.from === "you" ? "ml-auto rounded-br-[0.375rem] bg-primary text-primary-foreground" : "rounded-bl-[0.375rem] bg-muted"
              )}
            >
              {message.text}
            </motion.div>
          ))}
          {typing && (
            <motion.div key="typing" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex w-fit gap-1 rounded-[1.125rem] rounded-bl-[0.375rem] bg-muted px-3 py-2.5">
              {[0, 1, 2].map((dot) => (
                <motion.span key={dot} className="size-1.5 rounded-full bg-muted-foreground" animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: dot * 0.12 }} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <button type="button" onClick={send} className="mt-3 flex w-full items-center justify-between rounded-full border px-3 py-1.5 text-muted-foreground transition-colors hover:bg-muted">
        Ask for something else
        <SendHorizontal className="size-3.5" strokeWidth={2} />
      </button>
    </Frame>
  )
}

export function TasksCard() {
  const [done, setDone] = React.useState([true, true, true, false])
  const tasks = ["Theme installed", "Sidebar added", "Data grid wired", "Ship it"]
  const complete = done.filter(Boolean).length
  return (
    <Frame title="ship-checklist" className="w-56 space-y-2.5 text-sm">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        Ready to ship <span className="tabular-nums">{complete}/{tasks.length}</span>
      </div>
      <div className="flex flex-wrap gap-3" role="progressbar" aria-valuenow={(complete / tasks.length) * 100} aria-valuemin={0} aria-valuemax={100}>
        <div className="relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-muted">
          <div className="h-full bg-primary transition-all" style={{ width: `${(complete / tasks.length) * 100}%` }} />
        </div>
      </div>
      {tasks.map((task, index) => (
        <button
          key={task}
          type="button"
          onClick={() => setDone((d) => d.map((v, i) => (i === index ? !v : v)))}
          aria-pressed={done[index]}
          className="flex w-full items-center gap-2 rounded-[0.5rem] text-left"
        >
          <motion.span
            animate={{ scale: done[index] ? [1, 1.3, 1] : 1 }}
            className={cn("grid size-4 place-items-center rounded-full border", done[index] && "border-brand-blue bg-brand-blue text-white")}
          >
            {done[index] && <Check className="size-3" strokeWidth={2} />}
          </motion.span>
          <span className={cn("transition-colors", done[index] && "text-muted-foreground line-through")}>{task}</span>
        </button>
      ))}
      <AnimatePresence>
        {complete === tasks.length && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="text-xs font-medium text-brand-blue dark:text-brand-ice">
            Shipped! 🎉
          </motion.div>
        )}
      </AnimatePresence>
    </Frame>
  )
}
