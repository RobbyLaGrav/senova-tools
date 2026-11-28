// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Spinner } from "@/components/ui/spinner"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Spinner",
  description: "Small accessible loading indicator that inherits text colour.",
  category: "Feedback",
  tags: ["loading", "loader", "progress"],
  agent: "Use inline for short waits (<2s). For page or content loading prefer Skeleton.",
} satisfies Meta

export default function Example() {
  return (
    <div className="flex items-center gap-6">
      <Spinner size={14} /><Spinner /><Spinner size={24} className="text-primary" /><Spinner size={32} className="text-muted-foreground" />
    </div>
  )
}
