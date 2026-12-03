var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useMousePosition } from "@/hooks/use-mouse-position"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "useMousePosition",
  description: "Track the pointer relative to an element, in pixels and as 0–1 fractions, batched to animation frames.",
  category: "Hooks",
  tags: ["mouse", "pointer", "cursor", "position", "hover", "hook"],
  agent: "const [ref, { x, y, px, py, inside }] = useMousePosition(). Attach ref to the element; px/py are 0-1 fractions useful for parallax and gradients. For a single glow effect, SpotlightCard avoids re-renders.",
} satisfies Meta

export default function Example() {
  const [ref, pos] = useMousePosition()
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <div ref={ref} className="relative h-72 cursor-crosshair overflow-hidden rounded-2xl border bg-card shadow-xs">
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{ opacity: pos.inside ? 1 : 0, background: \`radial-gradient(240px circle at \${pos.x}px \${pos.y}px, color-mix(in oklch, var(--primary) 18%, transparent), transparent 70%)\` }}
        />
        <div className="pointer-events-none absolute inset-y-0 w-px bg-primary/30" style={{ left: pos.x, opacity: pos.inside ? 1 : 0 }} />
        <div className="pointer-events-none absolute inset-x-0 h-px bg-primary/30" style={{ top: pos.y, opacity: pos.inside ? 1 : 0 }} />
        <div className="absolute inset-0 flex items-center justify-center" style={{ perspective: 600 }}>
          <div
            className="flex size-28 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-from to-brand-to text-sm font-semibold text-white shadow-xl transition-transform duration-200 ease-out"
            style={{ transform: pos.inside ? \`rotateX(\${(0.5 - pos.py) * 30}deg) rotateY(\${(pos.px - 0.5) * 30}deg)\` : "none" }}
          >
            Move me
          </div>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2 font-mono text-xs">
        {[["x", \`\${Math.round(pos.x)}px\`], ["y", \`\${Math.round(pos.y)}px\`], ["px", pos.px.toFixed(2)], ["py", pos.py.toFixed(2)]].map(([k, v]) => (
          <div key={k} className="rounded-lg border bg-card px-3 py-2"><span className="text-muted-foreground">{k} </span><span className="tabular-nums">{v}</span></div>
        ))}
      </div>
    </div>
  )
}
`;export{e as default};