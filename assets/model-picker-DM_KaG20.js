var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  Header,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Select,
  SelectValue,
  composeRenderProps,
  type Key,
  type SelectProps,
} from "react-aria-components"
import { Check, ChevronDown, Zap } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { PopoverSurface } from "@/components/ui/popover"
import { Label } from "@/components/ui/field"

export interface ModelOption {
  id: string
  name: string
  /** Provider used for grouping, e.g. "Northwind Labs". */
  provider: string
  /** One line on what it's good at. */
  description?: string
  /** 1 (slow) to 5 (fastest). */
  speed: 1 | 2 | 3 | 4 | 5
  /** 1 to 5. */
  quality: 1 | 2 | 3 | 4 | 5
  /** 1 ($) to 4 ($$$$). */
  cost: 1 | 2 | 3 | 4
  /** Context window in tokens. */
  context: number
  /** Small tags, e.g. ["New", "Reasoning", "Vision"]. */
  tags?: string[]
  isDisabled?: boolean
}

const PROVIDER_TONES = ["from-chart-1 to-chart-5", "from-chart-2 to-chart-3", "from-chart-4 to-chart-1", "from-chart-3 to-chart-2", "from-chart-5 to-chart-2"]

/** "200K", "1M". */
export const formatContext = (n: number) => (n >= 1_000_000 ? \`\${+(n / 1_000_000).toFixed(1)}M\` : \`\${Math.round(n / 1000)}K\`)

/** A gradient mark for a provider, coloured consistently by its position in the list. */
export function ProviderMark({ provider, tone = 0, className }: { provider: string; tone?: number; className?: string }) {
  return (
    <span aria-hidden className={cn("flex size-5 shrink-0 items-center justify-center rounded-md bg-gradient-to-br text-[10px] font-bold text-white shadow-xs", PROVIDER_TONES[tone % PROVIDER_TONES.length], className)}>
      {provider[0]}
    </span>
  )
}

function Bars({ value, max = 5, label, className }: { value: number; max?: number; label: string; className?: string }) {
  return (
    <span role="img" aria-label={\`\${label} \${value} of \${max}\`} className={cn("flex items-end gap-[2px]", className)}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={cn("w-[3px] rounded-full", i < value ? "bg-current" : "bg-current opacity-20")} style={{ height: 4 + i * 2 }} />
      ))}
    </span>
  )
}

/** Speed, quality, cost and context for one model, as a compact row. */
export function ModelStats({ model, className }: { model: ModelOption; className?: string }) {
  return (
    <span className={cn("flex items-center gap-3 text-[11px] text-muted-foreground", className)}>
      <span className="flex items-center gap-1" title="Speed"><Zap aria-hidden className="!size-3" /><Bars value={model.speed} label="Speed" /></span>
      <span className="flex items-center gap-1" title="Quality">
        <span aria-hidden className="font-medium">Q</span>
        <Bars value={model.quality} label="Quality" />
      </span>
      <span aria-label={\`Cost \${model.cost} of 4\`} title="Cost" className="font-mono tracking-tight">
        <span className="text-foreground/80">{"$".repeat(model.cost)}</span>
        <span className="opacity-30">{"$".repeat(4 - model.cost)}</span>
      </span>
      <span title="Context window" className="rounded bg-muted px-1 font-mono tabular-nums">{formatContext(model.context)}</span>
    </span>
  )
}

export interface ModelPickerProps extends Omit<SelectProps<ModelOption>, "children" | "items"> {
  models: ModelOption[]
  /** "chip" sits in a composer toolbar; "field" is a full-width form control. Default "chip". */
  variant?: "chip" | "field"
  label?: React.ReactNode
}

/**
 * Choose a model, grouped by provider, with speed, quality and cost bars and the context size on every row.
 * A React Aria Select: type to jump, arrows to move. Use \`variant="chip"\` inside a PromptInput toolbar.
 */
export function ModelPicker({ models, variant = "chip", label, className, ...props }: ModelPickerProps) {
  const providers = React.useMemo(() => [...new Set(models.map((m) => m.provider))], [models])
  const disabledKeys = React.useMemo(() => models.filter((m) => m.isDisabled).map((m) => m.id as Key), [models])
  const chip = variant === "chip"
  return (
    <Select
      aria-label={label ? undefined : "Model"}
      disabledKeys={disabledKeys}
      defaultSelectedKey={props.selectedKey === undefined && props.defaultSelectedKey === undefined ? models[0]?.id : undefined}
      {...props}
      className={composeRenderProps(className, (c) => cn("group flex flex-col gap-1.5", !chip && "w-full", c))}
    >
      {label ? <Label>{label}</Label> : null}
      <AriaButton
        className={cn(
          "flex min-w-0 cursor-default items-center gap-2 text-sm outline-none transition-[background-color,border-color,box-shadow]",
          "data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/40",
          chip
            ? "h-8 w-fit rounded-full px-2 pr-2.5 font-medium data-[hovered]:bg-accent data-[pressed]:bg-accent"
            : "@container h-10 w-full rounded-lg border border-input bg-background px-2.5 shadow-xs data-[hovered]:border-foreground/25 data-[focus-visible]:border-ring",
        )}
      >
        <SelectValue<ModelOption> className="flex min-w-0 flex-1 items-center gap-2 text-left">
          {({ selectedItem, isPlaceholder }) =>
            isPlaceholder || !selectedItem ? (
              <span className="text-muted-foreground">Choose a model</span>
            ) : (
              <>
                <ProviderMark provider={selectedItem.provider} tone={providers.indexOf(selectedItem.provider)} className={chip ? "size-4 rounded-[5px] text-[8px]" : undefined} />
                <span className="truncate">{selectedItem.name}</span>
                {!chip ? <ModelStats model={selectedItem} className="ml-auto hidden @xs:flex" /> : null}
              </>
            )
          }
        </SelectValue>
        <ChevronDown aria-hidden className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[open]:rotate-180" />
      </AriaButton>
      <PopoverSurface placement={chip ? "top start" : "bottom start"} className="w-[min(25rem,calc(100vw-2rem))]">
        <ListBox<ModelOption> aria-label="Models" className="max-h-96 overflow-auto p-1 outline-none">
          {providers.map((p, pi) => (
            <ListBoxSection key={p} id={p} className="[&:not(:first-child)]:mt-1 [&:not(:first-child)]:border-t [&:not(:first-child)]:pt-1">
              <Header className="flex items-center gap-2 px-2 pb-1 pt-1.5 text-xs font-medium text-muted-foreground">
                <ProviderMark provider={p} tone={pi} className="size-4 rounded-[5px] text-[8px]" />
                {p}
              </Header>
              {models.filter((m) => m.provider === p).map((m) => (
                <ListBoxItem
                  key={m.id}
                  id={m.id}
                  value={m}
                  textValue={m.name}
                  className="group/model relative flex cursor-default select-none flex-col gap-1 rounded-lg px-2 py-2 pr-8 text-sm outline-none data-[disabled]:opacity-45 data-[focused]:bg-accent data-[focused]:text-accent-foreground"
                >
                  {({ isSelected }) => (
                    <>
                      <span className="flex items-center gap-2">
                        <span className="font-medium">{m.name}</span>
                        {m.tags?.map((t) => (
                          <span key={t} className={cn("rounded-full px-1.5 py-px text-[10px] font-medium", t === "New" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground group-data-[focused]/model:bg-background/70")}>
                            {t}
                          </span>
                        ))}
                      </span>
                      {m.description ? <span className="text-xs text-muted-foreground">{m.description}</span> : null}
                      <ModelStats model={m} className="mt-0.5" />
                      {isSelected ? <Check aria-hidden className="absolute right-2.5 top-2.5 size-4 text-primary" /> : null}
                    </>
                  )}
                </ListBoxItem>
              ))}
            </ListBoxSection>
          ))}
        </ListBox>
      </PopoverSurface>
    </Select>
  )
}
`;export{e as default};