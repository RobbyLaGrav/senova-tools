var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Download } from "@/components/ui/icons"
import { FileItem } from "@/components/ui/file-item"
import { Button } from "@/components/ui/button"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "File Item",
  description: "Attachment row with a colour-coded file-type icon, size, live upload progress, error and retry states, and actions.",
  category: "Data Display",
  tags: ["file", "attachment", "upload", "document", "progress", "dropzone"],
  agent: "Use for attachments and upload queues. \`name\` (extension picks the icon), \`size\` in bytes, \`status\` uploading/complete/error with \`progress\` and \`error\`, \`onRemove\`, \`onRetry\`, \`actions\`. formatBytes and FileIcon are exported too.",
} satisfies Meta

export default function Example() {
  const [progress, setProgress] = React.useState(12)
  const [files, setFiles] = React.useState(["brand-guidelines.pdf", "pipeline-q4.xlsx", "kickoff-recording.mp4", "hero-shot@2x.png", "api-client.zip"])
  React.useEffect(() => {
    const t = window.setInterval(() => setProgress((p) => (p >= 100 ? 5 : p + 6)), 450)
    return () => window.clearInterval(t)
  }, [])
  const has = (n: string) => files.includes(n)
  const remove = (n: string) => () => setFiles((f) => f.filter((x) => x !== n))
  return (
    <div className="grid w-[820px] max-w-full grid-cols-1 gap-3 @2xl:grid-cols-2">
      {has("brand-guidelines.pdf") ? (
        <FileItem name="brand-guidelines.pdf" size={4_218_000} meta="Maya Chen" onRemove={remove("brand-guidelines.pdf")} actions={<Button variant="ghost" size="icon-xs" aria-label="Download"><Download /></Button>} />
      ) : null}
      {has("pipeline-q4.xlsx") ? <FileItem name="pipeline-q4.xlsx" status="uploading" progress={progress} onRemove={remove("pipeline-q4.xlsx")} /> : null}
      {has("kickoff-recording.mp4") ? (
        <FileItem name="kickoff-recording.mp4" status="error" error="File is larger than 250 MB" onRetry={() => {}} onRemove={remove("kickoff-recording.mp4")} />
      ) : null}
      {has("hero-shot@2x.png") ? <FileItem name="hero-shot@2x.png" size={1_840_512} meta="2 min ago" onRemove={remove("hero-shot@2x.png")} /> : null}
      {has("api-client.zip") ? <FileItem name="api-client.zip" status="uploading" progress={Math.min(100, progress * 0.6 + 30)} onRemove={remove("api-client.zip")} /> : null}
      <FileItem name="contract-northwind-signed.docx" size={86_400} meta="Signed Nov 26" />
    </div>
  )
}
`;export{e as default};