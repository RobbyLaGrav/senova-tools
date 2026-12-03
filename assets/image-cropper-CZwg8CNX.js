var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Check, Undo2 } from "@/components/ui/icons"
import { CropPreview, ImageCropper, getCroppedImage, type PixelCrop } from "@/components/ui/image-cropper"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Toaster, toast } from "@/components/ui/toast"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Image Cropper",
  description: "Crop and position a photo with no dependencies: drag, wheel, pinch or keys to pan and zoom, aspect presets with a free frame, 90° rotation, a round avatar mask, a rule-of-thirds grid while you drag, and a canvas export helper.",
  category: "Media",
  tags: ["crop", "image editor", "avatar", "cover photo", "zoom", "rotate", "aspect ratio", "upload", "pan"],
  agent: "Use after a user picks a photo (avatar, cover, listing image) to frame it before upload. Pass \`src\` and \`alt\`, set \`defaultAspect\` (number or null for free) and \`defaultRound\` for avatars, and read \`onCropChange\` (source pixels incl. rotation). Export with \`await getCroppedImage(src, crop, { maxSize, round })\`; show a live thumbnail with CropPreview. For a fixed avatar upload flow use Avatar Upload instead.",
} satisfies Meta

function photo(name: string) {
  const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/"
  return \`\${base}photos/daylight/\${name}.jpg\`
}

export default function Example() {
  const src = photo("oakridge")
  const [crop, setCrop] = React.useState<PixelCrop | null>(null)
  const [round, setRound] = React.useState(false)
  const [applied, setApplied] = React.useState<{ url: string; round: boolean; size: string } | null>(null)
  const [busy, setBusy] = React.useState(false)

  const apply = async () => {
    if (!crop) return
    setBusy(true)
    try {
      const url = await getCroppedImage(src, crop, { maxSize: 1200, round })
      setApplied({ url, round, size: \`\${crop.width} × \${crop.height}\` })
      toast.success(round ? "Profile photo updated" : "Cover photo updated", { description: \`Cropped to \${crop.width} × \${crop.height} px.\` })
    } catch {
      toast.error("Couldn't crop this photo", { description: "Try another image." })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid w-full max-w-4xl gap-5 rounded-2xl border bg-card p-4 shadow-xs @xl:p-5 @2xl:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="min-w-0">
        <div className="mb-3">
          <h3 className="text-sm font-semibold tracking-tight">Oakridge Apartments · listing photo</h3>
          <p className="text-xs text-muted-foreground">Drag to reposition. Scroll, pinch or press + and − to zoom.</p>
        </div>
        <ImageCropper src={src} alt="Oakridge Apartments, front of the building" defaultAspect={4 / 3} round={round} onRoundChange={setRound} onCropChange={setCrop} />
      </div>

      <aside className="flex min-w-0 flex-col gap-4 border-t pt-4 @2xl:border-l @2xl:border-t-0 @2xl:pl-5 @2xl:pt-0">
        <div>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Live preview</p>
          <div className="flex items-end gap-3">
            <CropPreview src={src} crop={crop} round={round} size={round ? 128 : 172} label="Preview of the crop" className="shadow-sm ring-1 ring-border" />
            {!round ? <CropPreview src={src} crop={crop} size={52} label="Small thumbnail preview" className="rounded-md ring-1 ring-border" /> : null}
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[11.5px] tabular-nums">
            <dt className="text-muted-foreground">x, y</dt>
            <dd>{crop ? \`\${crop.x}, \${crop.y}\` : "–"}</dd>
            <dt className="text-muted-foreground">size</dt>
            <dd>{crop ? \`\${crop.width}×\${crop.height}\` : "–"}</dd>
            <dt className="text-muted-foreground">rotate</dt>
            <dd>{crop ? \`\${crop.rotation}°\` : "–"}</dd>
          </dl>
        </div>

        <div className="flex gap-2">
          <Button className="flex-1" onPress={apply} isPending={busy} isDisabled={!crop}><Check />Apply</Button>
          {applied ? (
            <Button variant="outline" size="icon" aria-label="Remove applied photo" onPress={() => { setApplied(null); toast("Applied photo cleared") }}><Undo2 /></Button>
          ) : null}
        </div>

        <div className="min-h-0">
          <p className="mb-2 flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            Applied {applied ? <Badge variant="success" size="sm">{applied.size}</Badge> : null}
          </p>
          {applied ? (
            <img src={applied.url} alt="The cropped photo" className={applied.round ? "size-24 animate-zoom-in rounded-full object-cover shadow-sm ring-1 ring-border" : "w-full animate-zoom-in rounded-lg shadow-sm ring-1 ring-border"} />
          ) : (
            <p className="rounded-lg border border-dashed px-3 py-4 text-center text-xs text-muted-foreground">Press Apply to render the crop to an image.</p>
          )}
        </div>
      </aside>
      <Toaster />
    </div>
  )
}
`;export{e as default};