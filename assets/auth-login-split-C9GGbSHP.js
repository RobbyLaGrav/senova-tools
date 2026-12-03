var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Form } from "react-aria-components"
import { GitHubIcon } from "@/components/ui/brand-icons"
import { Button, LinkButton } from "@/components/ui/button"
import { TextField } from "@/components/ui/text-field"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Login: split screen",
  description: "Two-column sign-in page with social login, email form and a brand panel with a testimonial.",
  category: "Auth",
  tags: ["login", "sign in", "auth", "split"],
  agent: "Drop-in /login page. Replace onSubmit with your auth call. Brand panel hides below lg.",
  height: 720,
} satisfies Meta

export default function AuthLoginSplit() {
  const [pending, setPending] = React.useState<"github" | "email" | null>(null)
  const signIn = (via: "github" | "email") => {
    setPending(via)
    setTimeout(() => { setPending(null); toast.success("Signed in", { description: via === "github" ? "Connected your GitHub account." : "Welcome back to Acme." }) }, 900)
  }
  return (
    <div className="grid min-h-[720px] bg-background lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-16">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 font-semibold"><span className="size-7 rounded-lg bg-gradient-to-br from-brand-from to-brand-to" />Acme</div>
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
          <p className="mt-1 text-sm text-muted-foreground">Sign in to continue to your workspace.</p>
          <Button variant="outline" className="mt-8 w-full" isPending={pending === "github"} onPress={() => signIn("github")}><GitHubIcon /> Continue with GitHub</Button>
          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
          <Form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); signIn("email") }}>
            <TextField label="Email" type="email" name="email" placeholder="you@company.com" isRequired />
            <TextField label="Password" type="password" name="password" isRequired />
            <Button type="submit" className="w-full" isPending={pending === "email"}>Sign in</Button>
          </Form>
          <p className="mt-6 text-center text-sm text-muted-foreground">No account? <LinkButton variant="link" href="#" onPress={() => toast("Opening sign-up", { description: "Create an Acme account in under a minute." })}>Create one</LinkButton></p>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-from to-brand-to p-12 text-white lg:flex lg:flex-col lg:justify-end">
        <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]" />
        <blockquote className="relative max-w-md text-2xl font-medium leading-snug">"We replaced four tools with one workspace and shipped our CRM in a weekend."</blockquote>
        <p className="relative mt-4 text-sm text-white/80">Maya Chen, Head of Ops at Northwind</p>
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};