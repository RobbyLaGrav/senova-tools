var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { useState } from "react"
import { AvatarUpload } from "@/components/ui/avatar-upload"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Avatar Upload",
  description: "Circular photo picker with instant preview, drag-and-drop, hover overlay, validation and remove.",
  category: "Inputs",
  tags: ["avatar", "profile photo", "image upload", "picture", "logo"],
  agent: "Use in profile and workspace settings for a single image. onChange(file | null) gives the File to upload; previews use object URLs that are cleaned up. Props: name (initials fallback), defaultSrc, size, shape circle|square, showActions, maxSize.",
} satisfies Meta

// Illustrative portrait, inline so the example needs no network.
const PORTRAIT =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6c79a"/><stop offset="1" stop-color="#e2735a"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><circle cx="60" cy="48" r="22" fill="#fff4ea" opacity=".92"/><path d="M18 120c4-26 22-40 42-40s38 14 42 40z" fill="#fff4ea" opacity=".92"/></svg>\`,
  )

export default function Example() {
  const [file, setFile] = useState<File | null>(null)
  return (
    <div className="flex w-full max-w-lg flex-col gap-8">
      <div className="rounded-xl border bg-card p-5 shadow-xs">
        <p className="mb-4 text-sm font-medium">Profile photo</p>
        <AvatarUpload name="Maya Okafor" defaultSrc={PORTRAIT} onChange={setFile} size="lg" />
        {file ? <p className="mt-3 text-xs text-muted-foreground">Ready to upload: {file.name}</p> : null}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-6">
        <AvatarUpload name="Northwind Labs" shape="square" description="Workspace logo, shown in the sidebar." />
        <div className="flex items-center gap-3">
          <AvatarUpload name="Diego Alvarez" size="sm" showActions={false} />
          <div className="text-sm">
            <p className="font-medium">Diego Alvarez</p>
            <p className="text-xs text-muted-foreground">Tap the photo to change it</p>
          </div>
        </div>
      </div>
    </div>
  )
}
`;export{e as default};