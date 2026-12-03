var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Toast",
  description: "Accessible toaster on React Aria's toast queue: stacked cards that fan out on hover, actions, promise toasts and smooth view-transition animations.",
  category: "Overlays",
  tags: ["notification", "snackbar", "sonner", "alert", "flash message"],
  agent: "Render <Toaster/> once near the app root, then call toast('...'), toast.success/error/warning/info(title, { description, action, timeout }) or toast.promise(p, { loading, success, error }) from anywhere. Keep messages short; never put the only copy of important info in a toast. For persistent page messages use Alert.",
} satisfies Meta

const wait = (ms: number, fail = false) => new Promise<number>((res, rej) => setTimeout(() => (fail ? rej(new Error("Network")) : res(128)), ms))

export default function Example() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex max-w-2xl flex-wrap justify-center gap-2">
        <Button variant="outline" onPress={() => toast("Draft saved", { description: "Last edited just now." })}>Default</Button>
        <Button variant="outline" onPress={() => toast.success("Invoice sent", { description: "INV-2041 to finance@northwind.com" })}>Success</Button>
        <Button variant="outline" onPress={() => toast.error("Payment failed", { description: "Your card was declined.", action: { label: "Retry", onAction: () => toast.success("Payment received") } })}>Error with action</Button>
        <Button variant="outline" onPress={() => toast.info("New version available", { description: "Refresh to get v2.4." })}>Info</Button>
        <Button variant="outline" onPress={() => toast("Message archived", { action: { label: "Undo", onAction: () => toast("Message restored") } })}>Undo</Button>
        <Button
          onPress={() =>
            toast.promise(wait(1800, Math.random() < 0.25), {
              loading: "Uploading 128 photos…",
              success: (n) => \`\${n} photos uploaded\`,
              error: "Upload failed. Check your connection.",
            })
          }
        >
          Promise
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">Fire a few, then hover the stack to fan it out. F6 jumps to the toasts.</p>
      <Toaster />
    </div>
  )
}
`;export{e as default};