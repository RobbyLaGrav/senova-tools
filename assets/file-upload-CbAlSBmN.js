var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { FileUpload, type UploadItem } from "@/components/ui/file-upload"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "File Upload",
  description: "Drag-and-drop or browse to upload, with type/size validation, per-file progress bars, status and remove.",
  category: "Inputs",
  tags: ["upload", "dropzone", "drag and drop", "file", "attachment", "progress"],
  agent: "Use for attaching documents or media. Wire storage with onUpload(file, onProgress) (defaults to a simulated upload); validate with accept, maxSize, maxFiles. onFilesChange gives the list. For a single profile photo use AvatarUpload.",
} satisfies Meta

function seed(): UploadItem[] {
  const make = (name: string, type: string, size: number) => new File([new Uint8Array(size)], name, { type })
  return [
    { id: "a", file: make("Q3 board deck.pdf", "application/pdf", 2_480_000), progress: 100, status: "done" },
    { id: "b", file: make("Revenue by region.csv", "text/csv", 86_000), progress: 100, status: "done" },
    { id: "c", file: make("launch-teaser.mov", "video/quicktime", 48_200_000), progress: 0, status: "error", error: "Connection lost" },
  ]
}

export default function Example() {
  const [items] = useState(seed)
  return (
    <div className="w-full max-w-lg">
      <FileUpload
        defaultItems={items}
        accept={["image/*", ".pdf", ".csv", "video/*"]}
        maxSize={50 * 1024 * 1024}
        maxFiles={8}
        hint="Images, PDF, CSV or video, up to 50 MB each"
      />
    </div>
  )
}
`;export{e as default};