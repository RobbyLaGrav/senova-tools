var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { ImageOff } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface ImageProps extends Omit<React.ComponentProps<"img">, "placeholder"> {
  /** Required: describe the image, or "" for decorative images. */
  alt: string
  /** Box aspect ratio, e.g. 16/9 or "4 / 3". Omit to size by the image. */
  ratio?: number | string
  /** Corner radius. Default "lg". */
  rounded?: "none" | "sm" | "md" | "lg" | "xl" | "2xl" | "full"
  /** object-fit. Default "cover". */
  fit?: "cover" | "contain"
  /** Tiny data URL shown blurred while loading (LQIP). Without it, a soft gradient shimmer is shown. */
  blurDataURL?: string
  /** What to show if the image fails. Defaults to an icon and the alt text. Without \`src\` the placeholder shows (e.g. while a URL is fetched). */
  fallback?: React.ReactNode
  /** Class for the wrapping box. */
  containerClassName?: string
}

const radius = { none: "rounded-none", sm: "rounded-sm", md: "rounded-md", lg: "rounded-lg", xl: "rounded-xl", "2xl": "rounded-2xl", full: "rounded-full" }

/**
 * An <img> with a blurred or gradient placeholder, fade-in on load, a fallback on error and an optional fixed aspect ratio.
 * Always pass \`alt\`. Use \`ratio\` to reserve space and avoid layout shift.
 */
export function Image({ alt, ratio, rounded = "lg", fit = "cover", blurDataURL, fallback, className, containerClassName, onLoad, onError, src, style, ref, loading = "lazy", ...props }: ImageProps) {
  const [state, setState] = React.useState<"loading" | "loaded" | "error">("loading")
  const imgRef = React.useRef<HTMLImageElement | null>(null)

  React.useEffect(() => {
    if (!src) return setState("loading")
    setState("loading")
    const img = imgRef.current
    // Cached images may have finished before hydration.
    if (img?.complete) setState(img.naturalWidth > 0 ? "loaded" : "error")
  }, [src])

  const setRefs = (el: HTMLImageElement | null) => {
    imgRef.current = el
    if (typeof ref === "function") ref(el)
    else if (ref) (ref as React.RefObject<HTMLImageElement | null>).current = el
  }

  return (
    <div
      data-state={state}
      className={cn("relative isolate overflow-hidden bg-muted", radius[rounded], containerClassName)}
      style={ratio != null ? { aspectRatio: typeof ratio === "number" ? String(ratio) : ratio } : undefined}
    >
      {state !== "loaded" && state !== "error" ? (
        blurDataURL ? (
          <img aria-hidden alt="" src={blurDataURL} className="absolute inset-0 size-full scale-110 object-cover blur-xl" />
        ) : (
          <div aria-hidden className="absolute inset-0 animate-shimmer bg-[linear-gradient(110deg,transparent_30%,color-mix(in_oklab,var(--color-foreground)_6%,transparent)_50%,transparent_70%)] bg-[length:200%_100%]">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-from/10 via-transparent to-brand-to/10" />
          </div>
        )
      ) : null}
      {state === "error" ? (
        fallback ?? (
          <div role="img" aria-label={alt || "Image unavailable"} className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-muted-foreground">
            <ImageOff aria-hidden className="size-6 opacity-70" />
            {alt ? <span className="line-clamp-2 max-w-[90%] text-xs">{alt}</span> : null}
          </div>
        )
      ) : null}
      {src && state !== "error" ? (
        <img
          ref={setRefs}
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          {...props}
          onLoad={(e) => {
            setState("loaded")
            onLoad?.(e)
          }}
          onError={(e) => {
            setState("error")
            onError?.(e)
          }}
          style={style}
          className={cn(
            "relative size-full transition-[opacity,filter,transform] duration-700 ease-out-expo",
            fit === "cover" ? "object-cover" : "object-contain",
            ratio == null && "h-auto",
            state === "loaded" ? "scale-100 opacity-100 blur-0" : "scale-[1.02] opacity-0 blur-sm",
            className,
          )}
        />
      ) : null}
    </div>
  )
}
`;export{e as default};