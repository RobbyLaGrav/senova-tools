var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { Skeleton, SkeletonText, SkeletonAvatar, SkeletonCard } from "@/components/ui/skeleton"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Skeleton",
  description: "Shimmering placeholders plus composed presets for text, avatars and cards, so loading layouts match the real content.",
  category: "Feedback",
  tags: ["skeleton", "loading", "placeholder", "shimmer", "shell"],
  agent: "Use while first-loading content: mirror the real layout with Skeleton (size via className), SkeletonText (lines), SkeletonAvatar (size) and SkeletonCard. \`animation\` shimmer/pulse/none. For reloading existing content use LoadingOverlay.",
} satisfies Meta

export default function Example() {
  return (
    <div className="grid w-[820px] max-w-full grid-cols-1 gap-5 @xl:grid-cols-[1fr_1.2fr]">
      <SkeletonCard />
      <div className="flex flex-col gap-5">
        <div role="status" aria-label="Loading contacts" className="divide-y rounded-xl border bg-card shadow-xs">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3">
              <SkeletonAvatar size="sm" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton shape="text" style={{ width: \`\${48 - i * 8}%\` }} />
                <Skeleton shape="text" className="h-2.5" style={{ width: \`\${32 + i * 6}%\` }} />
              </div>
              <Skeleton shape="pill" className="h-5 w-14" />
            </div>
          ))}
        </div>
        <div role="status" aria-label="Loading article" className="rounded-xl border bg-card p-5 shadow-xs">
          <Skeleton animation="pulse" className="mb-4 h-5 w-2/3" />
          <SkeletonText lines={4} animation="pulse" />
        </div>
        <div className="grid grid-cols-3 gap-3" role="status" aria-label="Loading metrics">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col gap-2.5 rounded-xl border bg-card p-4 shadow-xs">
              <Skeleton shape="text" className="w-1/2" />
              <Skeleton className="h-7 w-3/4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
`;export{e as default};