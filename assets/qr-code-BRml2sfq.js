var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { CopyButton } from "@/components/ui/description-list"
import { Sparkles } from "@/components/ui/icons"
import { QrCode, type QrErrorLevel, type QrModuleStyle } from "@/components/ui/qr-code"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { TextField } from "@/components/ui/text-field"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "QR Code",
  description: "QR codes generated entirely in TypeScript (byte mode, Reed–Solomon error correction, auto version and mask) rendered as crisp SVG with rounded or dot modules and a centre logo.",
  category: "Media",
  tags: ["qr", "qr code", "barcode", "share link", "scan", "wifi", "payment link", "2fa"],
  agent: "Use to hand a link, Wi-Fi login or payment URL to a phone. Pass \`value\`; \`level\` L/M/Q/H (use H with a \`logo\`); \`moduleStyle\` square | rounded | dots; \`size\` in px. tone='contrast' (default) keeps dark-on-white for scanners in dark mode. encodeQr(text, { level }) gives the raw matrix. Versions 1–40, UTF-8.",
} satisfies Meta

export default function Example() {
  const [value, setValue] = React.useState("https://senova.dev/invite/halcyon-design")
  const [style, setStyle] = React.useState<QrModuleStyle>("rounded")
  const [level, setLevel] = React.useState<QrErrorLevel>("H")
  return (
    <div className="grid w-full max-w-2xl items-center gap-8 rounded-2xl border bg-card p-6 shadow-xs @xl:grid-cols-[auto_1fr]">
      <div className="flex flex-col items-center gap-3">
        <QrCode value={value} size={200} moduleStyle={style} level={level} logo={level === "H" || level === "Q" ? <span className="flex size-full items-center justify-center bg-primary text-primary-foreground"><Sparkles /></span> : undefined} className="shadow-sm ring-1 ring-border" />
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          Scan to join Halcyon <CopyButton getValue={() => value} label="Copy link" className="size-7 opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <TextField label="Content" value={value} onChange={setValue} description={\`\${new TextEncoder().encode(value).length} bytes · any text or URL\`} />
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Modules</span>
          <SegmentedControl aria-label="Module style" size="sm" value={style} onChange={(v) => setStyle(v as QrModuleStyle)}>
            <SegmentedControlItem value="square">Square</SegmentedControlItem>
            <SegmentedControlItem value="rounded">Rounded</SegmentedControlItem>
            <SegmentedControlItem value="dots">Dots</SegmentedControlItem>
          </SegmentedControl>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Error correction</span>
          <SegmentedControl aria-label="Error correction" size="sm" value={level} onChange={(v) => setLevel(v as QrErrorLevel)}>
            <SegmentedControlItem value="L">L 7%</SegmentedControlItem>
            <SegmentedControlItem value="M">M 15%</SegmentedControlItem>
            <SegmentedControlItem value="Q">Q 25%</SegmentedControlItem>
            <SegmentedControlItem value="H">H 30%</SegmentedControlItem>
          </SegmentedControl>
          <p className="text-xs text-muted-foreground">The logo shows at Q and H, which survive the covered centre.</p>
        </div>
        <div className="flex items-center gap-4 border-t pt-4">
          {(["square", "rounded"] as const).map((s) => (
            <QrCode key={s} value="WIFI:T:WPA;S:Fieldnote Guest;P:river-lamp-42;;" size={72} moduleStyle={s} margin={2} level="M" label="Wi-Fi: Fieldnote Guest" className={s === "square" ? "hidden shrink-0 ring-1 ring-border @md:block" : "shrink-0 ring-1 ring-border"} />
          ))}
          <div className="min-w-0 text-xs text-muted-foreground">
            <div className="font-medium text-foreground">Fieldnote Guest Wi-Fi</div>
            Small codes stay crisp at any size.
          </div>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};