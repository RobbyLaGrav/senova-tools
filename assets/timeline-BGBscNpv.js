var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { CheckCircle2, FileSignature, GitPullRequest, Mail, Phone, Rocket, Sparkles } from "@/components/ui/icons"
import { Timeline, TimelineItem } from "@/components/ui/timeline"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Timeline",
  description: "Vertical timeline with icon or dot markers, timestamps, rich content and dashed connectors for upcoming steps.",
  category: "Data Display",
  tags: ["timeline", "history", "events", "steps", "changelog", "audit log"],
  agent: "Use for a chronological record (deal history, order tracking, release notes). TimelineItem \`icon\`, \`tone\`, \`title\`, \`time\`, children for rich content, \`pending\` for future steps. For social-style 'X did Y' entries grouped by day use ActivityFeed.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-[820px] max-w-full grid-cols-1 gap-10 @2xl:grid-cols-[1.3fr_1fr]">
      <Timeline>
        <TimelineItem icon={<Mail />} tone="outline" title="Intro email sent to Elena Rossi" time="Nov 12">
          Subject: “Northwind × Lumen: renewal and 40 new seats”
        </TimelineItem>
        <TimelineItem icon={<Phone />} tone="info" title="Discovery call · 32 min" time="Nov 15">
          <div className="rounded-lg border bg-card p-3 text-foreground/80 shadow-xs">
            Ops team wants SSO and audit logs before expanding. Budget approved for Q1; procurement needs a security review.
          </div>
        </TimelineItem>
        <TimelineItem icon={<FileSignature />} tone="warning" title="Proposal sent" time="Nov 21">
          <span className="inline-flex items-center gap-2">
            <Badge variant="outline" size="sm">Northwind-proposal-v3.pdf</Badge> opened 4 times
          </span>
        </TimelineItem>
        <TimelineItem icon={<CheckCircle2 />} tone="success" title={<>Deal moved to <span className="text-success">Won</span></>} time="Today, 10:24">
          <span className="flex items-center gap-2"><Avatar name="Maya Chen" size="xs" /> Maya Chen closed $48,000 ARR</span>
        </TimelineItem>
      </Timeline>
      <Timeline>
        <TimelineItem tone="success" title="v4.2 released" time="Nov 26">Workflow builder is now generally available.</TimelineItem>
        <TimelineItem icon={<GitPullRequest />} tone="primary" title="Release candidate" time="Nov 24" />
        <TimelineItem icon={<Sparkles />} tone="outline" title="AI summaries beta" time="Dec 2" pending />
        <TimelineItem icon={<Rocket />} tone="outline" title="v4.3 launch" time="Dec 15" />
      </Timeline>
    </div>
  )
}
`;export{e as default};