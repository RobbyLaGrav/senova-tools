var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { FilePreview, type FilePreviewFile } from "@/components/ui/file-preview"
import { formatBytes } from "@/components/ui/file-item"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "File Preview",
  description: "A file card that previews by type: photo thumbnail, PDF page with page count, spreadsheet grid, code lines, audio waveform or an icon, with a middle-truncated name that keeps the extension and Open and Download actions.",
  category: "Media",
  tags: ["file", "attachment", "preview", "thumbnail", "pdf", "spreadsheet", "waveform", "document", "card"],
  agent: "Use for attachments and file libraries where seeing the content helps pick the right file. Pass file={{ name, size, modified, ...kind data }}: src (image), pages (PDF), rows (spreadsheet), lines (code/text), peaks/duration (audio); the kind comes from the extension. onDownload handles Download; Open shows a large preview in a Dialog. Use FileItem for upload progress rows instead.",
} satisfies Meta

/** Public photo URL that respects the app's base path (same guard as the Daylight blocks). */
function photo(name: string) {
  const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/"
  return \`\${base}photos/daylight/\${name}.jpg\`
}

const FILES: FilePreviewFile[] = [
  { name: "Oakridge North Tower exterior.jpg", size: 2_480_000, modified: "Today, 9:41", src: photo("oakridge"), alt: "Oakridge Residences, North Tower" },
  { name: "Oakridge_Service_Agreement_2026_signed.pdf", size: 864_000, modified: "Yesterday", pages: 12, pageTitle: "Service Agreement" },
  {
    name: "Q4 cleaning schedule.xlsx",
    size: 48_300,
    modified: "Nov 26",
    rows: [
      ["Building", "Crew", "Day", "Hours"],
      ["North Tower", "B", "Tue", "6.5"],
      ["Garden Court", "B", "Wed", "4.0"],
      ["Harbor Point", "A", "Thu", "5.5"],
      ["Cedar Lofts", "C", "Fri", "3.0"],
      ["Brightline", "A", "Mon", "7.0"],
    ],
  },
  {
    name: "invoice-sync.ts",
    size: 3_412,
    modified: "Nov 24",
    lines: [
      "// Push approved invoices to the ledger",
      "export async function syncInvoices(since: Date) {",
      "  const rows = await db.invoices.approvedSince(since)",
      "  for (const inv of rows) {",
      "    await ledger.post({ id: inv.id, total: inv.total })",
      "  }",
      "  return rows.length",
      "}",
    ],
  },
  { name: "Call with Jamie Lee, Nov 8.m4a", size: 11_700_000, modified: "Nov 8", duration: "24:13" },
  { name: "garden-court-site-survey.dwg", size: 5_900_000, modified: "Oct 30" },
]

export default function Example() {
  return (
    <div className="w-full max-w-[880px]">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold tracking-tight">Oakridge Residences · Files</h3>
        <span className="text-xs tabular-nums text-muted-foreground">{FILES.length} files</span>
      </div>
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-3">
        {FILES.map((f) => (
          <FilePreview
            key={f.name}
            file={f}
            onDownload={(file) => toast.success(\`Downloading \${file.name}\`, { description: \`\${formatBytes(file.size)} · saved to Downloads\` })}
          />
        ))}
      </div>
      <Toaster />
    </div>
  )
}
`;export{e as default};