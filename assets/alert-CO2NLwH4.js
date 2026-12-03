var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import * as React from "react"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Alert",
  description: "Inline alert in five tones with title, description, an action slot and a dismiss button, announced with the right ARIA role.",
  category: "Feedback",
  tags: ["alert", "notice", "message", "warning", "error", "success", "inline"],
  agent: "Use for contextual messages inside a page or form section. \`variant\` info/success/warning/destructive/neutral, \`title\` + children for the description, \`action\` for a button, \`dismissible\`. For transient feedback use a toast; for site-wide notices use Banner; for docs use Callout.",
} satisfies Meta

export default function Example() {
  const [retrying, setRetrying] = React.useState(false)
  const retry = () => {
    setRetrying(true)
    window.setTimeout(() => {
      setRetrying(false)
      toast.success("Payment succeeded", { description: "$1,890 charged to Visa ending 4242. Thanks for staying on Scale." })
    }, 1200)
  }
  return (
    <div className="flex w-[640px] max-w-full flex-col gap-3">
      <Alert variant="info" title="Scheduled maintenance" dismissible>
        Reporting will be read-only on Sunday, Dec 6 from 02:00–03:00 UTC while we migrate to the new warehouse.
      </Alert>
      <Alert variant="success" title="Domain verified">
        mail.northwind.com is ready to send. DKIM and SPF records look good.
      </Alert>
      <Alert variant="warning" title="Your card expires soon" action={<Button size="sm" variant="outline" onPress={() => toast.info("Opening billing settings", { description: "You'd update the Visa ending 4242 there." })}>Update card</Button>}>
        The Visa ending 4242 expires on 12/26. Update it to avoid a failed renewal.
      </Alert>
      <Alert variant="destructive" title="Payment failed" action={<Button size="sm" variant="destructive" isPending={retrying} onPress={retry}>Retry payment</Button>}>
        We couldn't charge $1,890 for the Scale plan. Your workspace stays active for 7 more days.
      </Alert>
      <Alert>You have 3 unsaved filters. They'll be kept for this session only.</Alert>
      <Toaster />
    </div>
  )
}
`;export{e as default};