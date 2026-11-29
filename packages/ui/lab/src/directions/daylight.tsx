// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Daylight: the marketing page. Real photography sets the scene, the real product is the hero object, and the copy
// says plainly what changed: an assistant that notices, shows its work, and stays out of the way.
import * as React from "react"
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react"
import { ArrowRight, CornerDownLeft, Paperclip, CheckCircle2 } from "../../../src/components/icons"
import { DaylightApp } from "./daylight-app"
import "./daylight.css"

function Photo({ name, className, alt = "" }: { name: string; className?: string; alt?: string }) {
  const [ok, setOk] = React.useState(true)
  return ok ? <img src={`/photos/${name}.jpg`} alt={alt} onError={() => setOk(false)} className={`photo ${className ?? ""}`} /> : <span aria-hidden className={`photo block ${className ?? ""}`} />
}

export default function Daylight() {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 800], [0, reduce ? 0 : 120])
  return (
    <div className="dl min-h-screen">
      {/* Hero */}
      <header className="relative isolate h-[min(860px,100svh)] min-h-[620px] overflow-hidden bg-[#2a251d]">
        <motion.div style={{ y }} className="absolute inset-0 -z-10"><Photo name="hero" className="size-full scale-105 object-[60%_70%]" /></motion.div>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(20,16,10,.86)_0%,rgba(20,16,10,.66)_38%,rgba(20,16,10,.18)_72%,rgba(20,16,10,.05)_100%)]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(20,16,10,.5)_0%,rgba(20,16,10,0)_22%,rgba(20,16,10,0)_60%,rgba(20,16,10,.7)_100%)]" />
        <nav className="mx-auto flex max-w-[1240px] items-center gap-8 px-6 py-5 text-white">
          <a href="#/daylight" className="flex items-center gap-2 text-[17px] font-semibold tracking-[-0.01em]"><span className="grid size-7 place-items-center rounded-[8px] bg-white text-[13px] text-[var(--ink)]">N</span>Northwind</a>
          <div className="hidden items-center gap-7 text-[14px] text-white/80 md:flex">{["Product", "Assistant", "Customers", "Pricing"].map((t) => <a key={t} href="#" onClick={(e) => e.preventDefault()} className="hover:text-white">{t}</a>)}</div>
          <div className="ml-auto flex items-center gap-2">
            <a href="#/daylight-app" className="hidden px-3 text-[14px] text-white/85 hover:text-white sm:block">Sign in</a>
            <a href="#/daylight-app" className="btn h-9 bg-white px-4 text-[var(--ink)] hover:bg-white/90">Start free</a>
          </div>
        </nav>
        <div className="absolute inset-x-0 bottom-0 pb-[210px] sm:pb-[230px]">
          <div className="mx-auto max-w-[1240px] px-6 text-white">
            <p className="text-[13px] font-medium tracking-[0.01em] text-white/75">The CRM for businesses that happen in real places</p>
            <h1 className="serif mt-3 max-w-[900px] text-[clamp(2.7rem,6.4vw,5.6rem)] leading-[0.98]">Know every customer the way the corner shop did.</h1>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <p className="max-w-[470px] text-[16.5px] leading-relaxed text-white/90">Every call, quote, visit and invoice in one calm place, with an assistant that catches what changed and does the follow-ups you'd forget.</p>
              <div className="flex gap-2 sm:ml-auto">
                <a href="#/daylight-app" className="btn h-11 bg-white px-5 text-[15px] text-[var(--ink)] hover:bg-white/90">Start free</a>
                <a href="#product" className="btn h-11 px-5 text-[15px] text-white ring-1 ring-white/40 hover:bg-white/10">See the product <ArrowRight className="size-4" /></a>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Product, overlapping the photograph */}
      <section id="product" className="relative z-10 mx-auto -mt-[170px] max-w-[1320px] px-4 sm:px-6">
        <div className="shot overflow-hidden rounded-[18px]"><DaylightApp embedded /></div>
        <p className="mt-4 text-center text-[13px] text-[var(--ink-3)]">This is the working product. Press <kbd>Enter</kbd> on the suggestion, try <kbd>⌘K</kbd>, or click any deal.</p>
      </section>

      {/* What changed */}
      <section className="mx-auto mt-32 grid max-w-[1240px] gap-14 px-6 lg:grid-cols-[1fr_1.25fr]">
        <h2 className="serif text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.05]">An assistant that works where you work, not in a chat window.</h2>
        <div className="grid gap-10 sm:grid-cols-3 lg:gap-8">
          {[
            ["It notices", "It reads your inbox, calendar and invoices and spots what changed: a signed contract, a quote gone quiet, a follow-up that slipped."],
            ["It shows its work", "Each suggestion comes with its evidence and the exact changes it will make. One key to accept, and undo is always there."],
            ["It stays out of the way", "No bot to babysit. Suggestions sit on the record they belong to and disappear once you've decided."],
          ].map(([t, d], i) => (
            <div key={t} className="border-t border-[var(--line-2)] pt-5">
              <div className="num text-[12px] text-[var(--ink-3)]">0{i + 1}</div>
              <h3 className="mt-2 text-[17px] font-semibold tracking-[-0.01em]">{t}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--ink-2)]">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* The suggestion, up close */}
      <section className="mx-auto mt-28 grid max-w-[1240px] items-center gap-10 px-6 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-[18px]">
          <Photo name="oakridge" className="aspect-[4/3] w-full" alt="An apartment building" />
          <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6">
            <div className="panel shot p-4">
              <div className="flex items-center gap-2 text-[12px] text-[var(--ink-3)]"><span className="grid size-4 place-items-center rounded-full bg-[var(--assist)] text-white"><svg viewBox="0 0 16 16" width="9" height="9" aria-hidden><path d="M8 1.5 9.6 6.4 14.5 8 9.6 9.6 8 14.5 6.4 9.6 1.5 8 6.4 6.4Z" fill="currentColor" /></svg></span><span className="font-medium text-[var(--assist)]">Assistant</span> · 08:12</div>
              <div className="mt-1 text-[15px] font-semibold">Oakridge Apartments signed the agreement</div>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-[7px] border hairline bg-[var(--canvas)] px-2 py-1 text-[12px]"><Paperclip className="size-3.5 text-[var(--ink-3)]" />Oakridge_Service_Agreement_signed.pdf</div>
              <div className="mt-3 flex items-center gap-2"><span className="text-[12.5px] text-[var(--ink-3)]">Stage <s>Negotiating</s> → <b className="text-[var(--won)]">Won</b></span>
                <span className="btn btn-primary ml-auto h-8 px-3 text-[12.5px]">Move to Won <CornerDownLeft className="size-3.5 opacity-60" /></span></div>
            </div>
          </div>
        </div>
        <div className="lg:pl-8">
          <p className="text-[13px] font-medium text-[var(--assist)]">Evidence, then action</p>
          <h2 className="serif mt-3 text-[clamp(1.9rem,3.2vw,2.8rem)] leading-[1.08]">You see why before you say yes.</h2>
          <p className="mt-4 max-w-[480px] text-[16px] leading-relaxed text-[var(--ink-2)]">The assistant never moves a deal on a hunch. It brings the signed PDF, names who sent it, and lists exactly what will change, so saying yes takes a second and saying no takes one more.</p>
          <ul className="mt-7 space-y-3 text-[14.5px]">
            {["Every change is signed: you, a teammate, or the assistant", "Undo on everything, for 30 days", "Nothing leaves your workspace without your OK"].map((t) => (
              <li key={t} className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[var(--won)]" />{t}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Places */}
      <section className="mx-auto mt-32 max-w-[1240px] px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="serif max-w-[620px] text-[clamp(1.9rem,3.2vw,2.8rem)] leading-[1.08]">Made for work that happens somewhere.</h2>
          <p className="max-w-[380px] text-[15px] leading-relaxed text-[var(--ink-2)]">Every account carries the place it belongs to: the building, the clinic, the studio. You remember a place long before you remember a name.</p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[["brightline", "Property managers", "Renewals, walkthroughs and every building in the portfolio."], ["lumen", "Clinics and care", "Referrals, visits and the practice behind each one."], ["fieldwork", "Studios and trades", "Quotes, site visits and the follow-up after the job."]].map(([p, t, d]) => (
            <figure key={t} className="group">
              <div className="overflow-hidden rounded-[16px]"><Photo name={p!} className="aspect-[4/5] w-full transition duration-700 group-hover:scale-[1.03]" /></div>
              <figcaption className="mt-4"><div className="text-[16px] font-semibold">{t}</div><div className="mt-1 text-[14px] text-[var(--ink-2)]">{d}</div></figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Close */}
      <section className="mx-auto mt-32 max-w-[1240px] px-6">
        <div className="relative isolate overflow-hidden rounded-[22px] bg-[#2a251d] px-8 py-20 text-white sm:px-14">
          <Photo name="halcyon" className="absolute inset-0 -z-10 size-full opacity-55" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#16140f]/85 via-[#16140f]/55 to-transparent" />
          <h2 className="serif max-w-[640px] text-[clamp(2rem,4vw,3.4rem)] leading-[1.04]">Start with today. Bring the rest over in an afternoon.</h2>
          <p className="mt-4 max-w-[460px] text-[16px] text-white/80">Import from a spreadsheet or your old CRM. Your first suggestions show up within the hour.</p>
          <div className="mt-8 flex gap-2"><a href="#/daylight-app" className="btn h-11 bg-white px-5 text-[15px] text-[var(--ink)]">Start free</a><a href="#/daylight-app" className="btn h-11 px-5 text-[15px] text-white ring-1 ring-white/40 hover:bg-white/10">Open the demo</a></div>
        </div>
      </section>

      <footer className="mx-auto mt-20 flex max-w-[1240px] flex-wrap items-center gap-4 border-t hairline px-6 py-8 text-[13px] text-[var(--ink-3)]">
        <span className="font-semibold text-[var(--ink)]">Northwind</span><span>Prototype · Senova lab · not deployed</span>
        <a href="#/daylight-credits" className="ml-auto hover:text-[var(--ink)]">Photo credits</a>
      </footer>
    </div>
  )
}
