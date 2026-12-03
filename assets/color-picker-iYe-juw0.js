var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { Button as AriaButton, ColorPicker as AriaColorPicker, ColorPickerStateContext, DialogTrigger, parseColor, type ColorPickerProps as AriaColorPickerProps } from "react-aria-components"
import { ChevronDown, Pipette } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Popover } from "@/components/ui/popover"
import { ColorArea } from "@/components/ui/color-area"
import { ColorSlider } from "@/components/ui/color-slider"
import { ColorField } from "@/components/ui/color-field"
import { ColorSwatch } from "@/components/ui/color-swatch"
import { ColorSwatchPicker, ColorSwatchPickerItem } from "@/components/ui/color-swatch-picker"

const DEFAULT_PRESETS = ["#0f172a", "#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899", "#64748b", "#a16207", "#ffffff"]

interface EyeDropperLike { open: () => Promise<{ sRGBHex: string }> }

function EyeDropperButton() {
  const state = React.useContext(ColorPickerStateContext)
  const [supported, setSupported] = React.useState(false)
  React.useEffect(() => setSupported("EyeDropper" in window), [])
  if (!supported || !state) return null
  return (
    <AriaButton
      aria-label="Pick a colour from the screen"
      onPress={async () => {
        try {
          const Ctor = (window as unknown as { EyeDropper: new () => EyeDropperLike }).EyeDropper
          const res = await new Ctor().open()
          state.setColor(parseColor(res.sRGBHex))
        } catch {
          /* cancelled */
        }
      }}
      className="flex size-9 shrink-0 cursor-default items-center justify-center rounded-lg border border-input bg-background text-muted-foreground shadow-xs outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/50"
    >
      <Pipette aria-hidden className="size-4" />
    </AriaButton>
  )
}

function TriggerValue({ showHex }: { showHex: boolean }) {
  const state = React.useContext(ColorPickerStateContext)
  return showHex && state ? <span className="font-mono text-sm uppercase tabular-nums">{state.color.toString(state.color.getChannelValue("alpha") < 1 ? "hexa" : "hex")}</span> : null
}

export interface ColorPickerProps extends Omit<AriaColorPickerProps, "children"> {
  /** Accessible label for the trigger and dialog. */
  label?: string
  /** Preset swatches shown under the editor. Pass [] to hide. */
  presets?: string[]
  /** Show an opacity slider. */
  showAlpha?: boolean
  /** Show the hex value in the trigger. */
  showHex?: boolean
  /** Render only the swatch as the trigger. */
  variant?: "field" | "swatch"
  className?: string
}

/**
 * A complete colour picker in a popover: saturation/brightness area, hue (and optional alpha) slider, hex field, eyedropper and presets.
 * Control with \`value\` / \`onChange\` (string or Color). Use variant="swatch" for compact toolbars.
 */
export function ColorPicker({ label = "Colour", presets = DEFAULT_PRESETS, showAlpha, showHex = true, variant = "field", className, ...props }: ColorPickerProps) {
  return (
    <AriaColorPicker {...props}>
      <DialogTrigger>
        <AriaButton
          aria-label={label}
          className={cn(
            "group/cp inline-flex cursor-default items-center gap-2 outline-none transition-[background-color,box-shadow,border-color]",
            "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/50",
            variant === "field"
              ? "h-9 rounded-lg border border-input bg-background pl-1.5 pr-2.5 shadow-xs data-[hovered]:border-foreground/25 data-[pressed]:bg-accent"
              : "rounded-lg p-0.5 data-[hovered]:bg-accent",
            className,
          )}
        >
          <ColorSwatch size={variant === "field" ? "sm" : "md"} shape="rounded" className="rounded-md" />
          {variant === "field" ? (
            <>
              <TriggerValue showHex={showHex} />
              <ChevronDown aria-hidden className="ml-1 size-3.5 text-muted-foreground transition-transform group-aria-expanded/cp:rotate-180" />
            </>
          ) : null}
        </AriaButton>
        <Popover aria-label={label} placement="bottom start" className="w-64 p-3">
          <div className="flex flex-col gap-3">
            <ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness" className="h-40 w-full rounded-lg" />
            <ColorSlider colorSpace="hsb" channel="hue" aria-label="Hue" showValue={false} />
            {showAlpha ? <ColorSlider channel="alpha" aria-label="Opacity" showValue={false} /> : null}
            <div className="flex items-center gap-2">
              <ColorField aria-label="Hex" className="flex-1" />
              <EyeDropperButton />
            </div>
            {presets.length ? (
              <div className="border-t pt-3">
                <ColorSwatchPicker aria-label="Presets" size="sm" shape="rounded" className="grid grid-cols-6 justify-between gap-y-2">
                  {presets.map((c) => <ColorSwatchPickerItem key={c} color={c} className="justify-self-center" />)}
                </ColorSwatchPicker>
              </div>
            ) : null}
          </div>
        </Popover>
      </DialogTrigger>
    </AriaColorPicker>
  )
}
`;export{e as default};