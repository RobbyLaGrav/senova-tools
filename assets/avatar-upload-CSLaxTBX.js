var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, DropZone, FileTrigger, isFileDropItem, type DropZoneProps } from "react-aria-components"
import { Camera, Trash2 } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { colorFor, initials } from "@/components/ui/avatar"

type DropEvent = Parameters<NonNullable<DropZoneProps["onDrop"]>>[0]

const sizes = { sm: "size-14 text-base", md: "size-20 text-xl", lg: "size-28 text-3xl" }

export interface AvatarUploadProps {
  /** Person or team name: used for initials, colour and labels. */
  name: string
  /** Existing image URL. */
  defaultSrc?: string
  /** Called with the chosen file, or null when removed. */
  onChange?: (file: File | null) => void
  /** Max file size in bytes (default 5 MB). */
  maxSize?: number
  size?: "sm" | "md" | "lg"
  shape?: "circle" | "square"
  /** Show "Upload" / "Remove" buttons beside the avatar. */
  showActions?: boolean
  description?: React.ReactNode
  className?: string
}

/**
 * A circular image picker with instant preview (URL.createObjectURL), drag-and-drop, hover overlay and remove.
 * Upload the file from \`onChange\`; the preview URL is revoked automatically.
 */
export function AvatarUpload({ name, defaultSrc, onChange, maxSize = 5 * 1024 * 1024, size = "md", shape = "circle", showActions = true, description = "JPG, PNG or GIF. 5 MB max.", className }: AvatarUploadProps) {
  const [src, setSrc] = React.useState<string | undefined>(defaultSrc)
  const [error, setError] = React.useState<string | null>(null)
  const objectUrl = React.useRef<string | null>(null)
  // While the system file dialog is open, highlight the avatar and say so, so the press visibly did something.
  const [picking, setPicking] = React.useState(false)
  const [pickCount, setPickCount] = React.useState(0)
  const startPicking = () => {
    setPicking(true)
    setPickCount((n) => n + 1)
    window.addEventListener("focus", () => window.setTimeout(() => setPicking(false), 300), { once: true })
  }

  React.useEffect(() => () => { if (objectUrl.current) URL.revokeObjectURL(objectUrl.current) }, [])

  const pick = (file: File | undefined) => {
    setPicking(false)
    if (!file) return
    if (!file.type.startsWith("image/")) { setError("Choose an image file."); return }
    if (file.size > maxSize) { setError(\`Image must be under \${Math.round(maxSize / 1024 / 1024)} MB.\`); return }
    setError(null)
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    objectUrl.current = URL.createObjectURL(file)
    setSrc(objectUrl.current)
    onChange?.(file)
  }
  const remove = () => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    objectUrl.current = null
    setSrc(undefined)
    setError(null)
    onChange?.(null)
  }
  const onDrop = async (e: DropEvent) => {
    const item = e.items.find(isFileDropItem)
    if (item) pick(await item.getFile())
  }

  const radius = shape === "circle" ? "rounded-full" : "rounded-2xl"

  return (
    <div className={cn("flex items-center gap-5", className)}>
      <DropZone onDrop={onDrop} getDropOperation={() => "copy"} aria-label={\`Drop a photo for \${name}\`} className={cn("group/av relative shrink-0 outline-none", radius)}>
        <FileTrigger acceptedFileTypes={["image/*"]} onSelect={(l) => pick(l?.[0])}>
          <AriaButton
            aria-label={src ? \`Change photo for \${name}\` : \`Upload photo for \${name}\`}
            onPress={startPicking}
            data-picking={picking || undefined}
            className={cn(
              "relative flex cursor-pointer items-center justify-center overflow-hidden font-semibold outline-none ring-offset-2 ring-offset-background",
              "transition-[box-shadow,transform] duration-200 data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
              "group-data-[drop-target]/av:ring-[3px] group-data-[drop-target]/av:ring-primary data-[picking]:ring-[3px] data-[picking]:ring-primary/60",
              radius,
              sizes[size],
            )}
            style={src ? undefined : colorFor(name)}
          >
            {src ? <img src={src} alt="" className="size-full object-cover animate-fade-in" /> : <span aria-hidden>{initials(name)}</span>}
            <span aria-hidden className={cn("absolute inset-0 flex flex-col items-center justify-center gap-0.5 bg-black/50 text-[11px] font-medium text-white opacity-0 transition-opacity duration-200 group-hover/av:opacity-100 group-data-[drop-target]/av:opacity-100 [[data-focus-visible]>&]:opacity-100", radius)}>
              <Camera className="size-5" />
              {size !== "sm" ? <span>{src ? "Change" : "Upload"}</span> : null}
            </span>
          </AriaButton>
        </FileTrigger>
        {!showActions ? (
          <span aria-hidden className="pointer-events-none absolute -bottom-0.5 -right-0.5 flex size-7 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow-sm">
            <Camera className="size-3.5" />
          </span>
        ) : null}
      </DropZone>
      {showActions ? (
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <FileTrigger acceptedFileTypes={["image/*"]} onSelect={(l) => pick(l?.[0])}>
              <AriaButton onPress={startPicking} className={buttonVariants({ variant: "outline", size: "sm" })}>{src ? "Change photo" : "Upload photo"}</AriaButton>
            </FileTrigger>
            {src ? (
              <AriaButton onPress={remove} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-muted-foreground")}>
                <Trash2 aria-hidden /> Remove
              </AriaButton>
            ) : null}
          </div>
          {error ? <p role="alert" className="text-xs font-medium text-destructive">{error}</p> : picking ? <p key={pickCount} className="animate-fade-in text-xs text-primary" aria-live="polite">Choose an image in the dialog…</p> : description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
        </div>
      ) : null}
    </div>
  )
}
`;export{e as default};