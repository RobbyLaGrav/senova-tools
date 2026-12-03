var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  Link as AriaLink,
  RadioButton,
  RadioField,
  RadioGroup as AriaRadioGroup,
  SwitchButton,
  SwitchField,
  type PressEvent,
} from "react-aria-components"
import { cva, type VariantProps } from "class-variance-authority"
import { Check, ChevronRight } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

type Variant = "inset" | "plain"
const ListContext = React.createContext<{ variant: Variant }>({ variant: "inset" })
/** Whether rows sit in a plain list (wrap in role=listitem) or a radio group (no wrapper). */
const SectionKindContext = React.createContext<"list" | "single">("list")

export const groupedListVariants = cva("flex flex-col text-foreground", {
  variants: {
    variant: {
      inset: "gap-7 bg-muted/60 py-5",
      plain: "gap-6 bg-background py-3",
    },
  },
  defaultVariants: { variant: "inset" },
})

export interface GroupedListProps extends React.ComponentProps<"div">, VariantProps<typeof groupedListVariants> {}

/**
 * A settings-style list of grouped sections. \`variant="inset"\` (default) floats rounded groups on a tinted background;
 * \`"plain"\` runs full width with hairlines. Children are GroupedListSection elements.
 */
export function GroupedList({ variant = "inset", className, ...props }: GroupedListProps) {
  const v = variant ?? "inset"
  return (
    <ListContext.Provider value={{ variant: v }}>
      <div data-variant={v} {...props} className={cn(groupedListVariants({ variant: v }), className)} />
    </ListContext.Provider>
  )
}

interface SectionBase extends Omit<React.ComponentProps<"section">, "onChange" | "defaultValue"> {
  /** Small caps label above the group. Also names the group for screen readers. */
  header?: React.ReactNode
  /** Explanatory note under the group. */
  footer?: React.ReactNode
}

export interface GroupedListSectionProps extends SectionBase {
  /** "list" (default) for mixed rows; "single" makes the group a radio group of GroupedListOption rows. */
  selectionMode?: "list" | "single"
  /** Selected option value when selectionMode="single". */
  value?: string | null
  defaultValue?: string
  onChange?: (value: string) => void
  /** Accessible name when there is no header. */
  "aria-label"?: string
}

/** One group of rows with an optional header and footer note. Set \`selectionMode="single"\` for a checkmark choice. */
export function GroupedListSection({ header, footer, selectionMode = "list", value, defaultValue, onChange, children, className, "aria-label": ariaLabel, ...props }: GroupedListSectionProps) {
  const { variant } = React.useContext(ListContext)
  const id = React.useId()
  const headerId = header ? \`\${id}-h\` : undefined
  const footerId = footer ? \`\${id}-f\` : undefined
  const box = cn(
    "flex flex-col bg-card",
    variant === "inset" ? "mx-4 overflow-hidden rounded-xl shadow-xs ring-1 ring-border/60" : "border-y",
  )
  return (
    <section {...props} aria-labelledby={headerId} className={cn("flex flex-col", className)}>
      {header ? (
        <h3 id={headerId} className={cn("pb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground", variant === "inset" ? "px-8" : "px-4")}>
          {header}
        </h3>
      ) : null}
      <SectionKindContext.Provider value={selectionMode}>
        {selectionMode === "single" ? (
          <AriaRadioGroup
            aria-labelledby={headerId}
            aria-label={headerId ? undefined : ariaLabel}
            aria-describedby={footerId}
            value={value}
            defaultValue={defaultValue}
            onChange={onChange}
            className={box}
          >
            {children}
          </AriaRadioGroup>
        ) : (
          <div role="list" aria-label={headerId ? undefined : ariaLabel} aria-describedby={footerId} className={box}>
            {children}
          </div>
        )}
      </SectionKindContext.Provider>
      {footer ? (
        <p id={footerId} className={cn("pt-1.5 text-xs leading-relaxed text-muted-foreground", variant === "inset" ? "px-8" : "px-4")}>
          {footer}
        </p>
      ) : null}
    </section>
  )
}

export type GroupedListTone = "primary" | "info" | "success" | "warning" | "destructive" | "neutral" | "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5"

const tileTones: Record<GroupedListTone, string> = {
  primary: "bg-primary text-primary-foreground",
  info: "bg-info text-info-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  destructive: "bg-destructive text-destructive-foreground",
  neutral: "bg-muted-foreground text-background",
  "chart-1": "bg-chart-1 text-white",
  "chart-2": "bg-chart-2 text-white",
  "chart-3": "bg-chart-3 text-white",
  "chart-4": "bg-chart-4 text-white",
  "chart-5": "bg-chart-5 text-white",
}

/** The small rounded square behind a row icon, coloured from the theme tokens. */
export function GroupedListIcon({ tone = "info", className, children }: { tone?: GroupedListTone; className?: string; children: React.ReactNode }) {
  return (
    <span aria-hidden className={cn("flex size-7 shrink-0 items-center justify-center rounded-[7px] shadow-xs [&_svg]:size-4", tileTones[tone], className)}>
      {children}
    </span>
  )
}

const rowBase = cn(
  "group/press relative flex w-full items-center gap-3 pl-4 text-left outline-none transition-colors duration-100",
  "data-[focus-visible]:z-10 data-[focus-visible]:ring-2 data-[focus-visible]:ring-inset data-[focus-visible]:ring-ring",
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
)
const rowPressable = "cursor-default data-[hovered]:bg-accent/60 data-[pressed]:bg-accent"

interface RowContentProps {
  /** Main label. */
  title: React.ReactNode
  /** Second line under the title. */
  subtitle?: React.ReactNode
  /** Icon shown in a coloured tile. */
  icon?: React.ReactNode
  /** Tile colour for \`icon\`. Default "info". */
  iconTone?: GroupedListTone
  /** Custom leading element (an Avatar), instead of \`icon\`. */
  leading?: React.ReactNode
  /** "lg" for a taller row, e.g. a profile row with an avatar. */
  size?: "md" | "lg"
}

function RowBody({ title, subtitle, icon, iconTone, leading, size, tone, align, trailing }: RowContentProps & { tone?: "default" | "destructive"; align?: "start" | "center"; trailing?: React.ReactNode }) {
  return (
    <>
      {leading ?? (icon ? <GroupedListIcon tone={iconTone}>{icon}</GroupedListIcon> : null)}
      <span
        className={cn(
          "flex min-w-0 flex-1 items-center gap-2 self-stretch border-b pr-4 group-last/row:border-b-0",
          size === "lg" ? "min-h-16 py-3" : "min-h-11 py-2",
        )}
      >
        <span className={cn("flex min-w-0 flex-1 flex-col", align === "center" && "items-center text-center")}>
          <span className={cn("truncate leading-snug", size === "lg" ? "text-[17px] font-semibold tracking-tight" : "text-[15px]", tone === "destructive" && "text-destructive")}>{title}</span>
          {subtitle ? <span className={cn("line-clamp-2 text-muted-foreground", size === "lg" ? "text-[13px]" : "text-xs")}>{subtitle}</span> : null}
        </span>
        {trailing}
      </span>
    </>
  )
}

function Wrap({ children }: { children: React.ReactNode }) {
  const kind = React.useContext(SectionKindContext)
  return kind === "list" ? <div role="listitem" className="group/row">{children}</div> : <>{children}</>
}

export interface GroupedListItemProps extends RowContentProps {
  /** Muted value text before the accessory, e.g. "On" or "Chime". */
  value?: React.ReactNode
  /** Count or label in a pill (a Badge or a number). */
  badge?: React.ReactNode
  /** Trailing mark. Defaults to "chevron" for links and navigation rows, otherwise "none". */
  accessory?: "chevron" | "check" | "none"
  /** Destructive rows use the destructive colour; pair with \`align="center"\` for "Sign out". */
  tone?: "default" | "destructive"
  align?: "start" | "center"
  /** Renders the row as a link. */
  href?: string
  /** Renders the row as a button. Set \`accessory="chevron"\` when it opens another screen. */
  onPress?: (e: PressEvent) => void
  isDisabled?: boolean
  className?: string
  "aria-label"?: string
  /** Ref to the interactive element (to restore focus after navigating back). */
  ref?: React.Ref<HTMLElement>
}

/**
 * A row in a GroupedListSection: icon tile or avatar, title and subtitle, trailing value, badge and chevron or checkmark.
 * With \`href\` it is a link, with \`onPress\` a button, otherwise static text. Works inside a PressResponder (ConfirmPopover, DialogTrigger).
 */
export function GroupedListItem({ value, badge, accessory, tone = "default", align = "start", href, onPress, isDisabled, className, ref, "aria-label": ariaLabel, ...content }: GroupedListItemProps) {
  const acc = accessory ?? (href ? "chevron" : "none")
  const trailing = (
    <>
      {value != null ? <span className="shrink-0 text-[15px] text-muted-foreground">{value}</span> : null}
      {badge != null ? (
        typeof badge === "number" || typeof badge === "string" ? (
          <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-destructive px-1.5 text-xs font-semibold tabular-nums text-destructive-foreground">{badge}</span>
        ) : (
          badge
        )
      ) : null}
      {acc === "chevron" ? <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground/70" /> : null}
      {acc === "check" ? <Check aria-hidden className="size-4 shrink-0 text-primary" /> : null}
    </>
  )
  const body = <RowBody {...content} tone={tone} align={align} trailing={trailing} />
  if (href) {
    return (
      <Wrap>
        <AriaLink ref={ref as React.Ref<HTMLAnchorElement>} href={href} onPress={onPress} isDisabled={isDisabled} aria-label={ariaLabel} className={cn(rowBase, rowPressable, className)}>
          {body}
        </AriaLink>
      </Wrap>
    )
  }
  if (onPress || ariaLabel) {
    return (
      <Wrap>
        <AriaButton ref={ref as React.Ref<HTMLButtonElement>} onPress={onPress} isDisabled={isDisabled} aria-label={ariaLabel} className={cn(rowBase, rowPressable, className)}>
          {body}
        </AriaButton>
      </Wrap>
    )
  }
  return (
    <Wrap>
      <div className={cn(rowBase, className)}>{body}</div>
    </Wrap>
  )
}

/** A pressable row used as the trigger of a ConfirmPopover or DialogTrigger (it must render a React Aria Button). */
export function GroupedListButton(props: Omit<GroupedListItemProps, "href">) {
  // A Button child of DialogTrigger receives onPress from the PressResponder; rendering AriaButton unconditionally keeps that working.
  return <GroupedListItem {...props} onPress={props.onPress ?? (() => {})} />
}

export interface GroupedListSwitchProps extends RowContentProps {
  isSelected?: boolean
  defaultSelected?: boolean
  onChange?: (isSelected: boolean) => void
  isDisabled?: boolean
  className?: string
}

/** A row that is a switch: the whole row toggles, announced as a switch with its title. */
export function GroupedListSwitch({ isSelected, defaultSelected, onChange, isDisabled, className, ...content }: GroupedListSwitchProps) {
  return (
    <Wrap>
      <SwitchField isSelected={isSelected} defaultSelected={defaultSelected} onChange={onChange} isDisabled={isDisabled}>
        <SwitchButton className={cn(rowBase, "group/switch cursor-default", className)}>
          <RowBody
            {...content}
            trailing={
              <span
                aria-hidden
                className={cn(
                  "relative inline-flex h-[1.625rem] w-[2.75rem] shrink-0 items-center rounded-full bg-input p-0.5 shadow-inner transition-colors duration-200",
                  "group-data-[selected]/switch:bg-success",
                )}
              >
                <span className="block size-[1.375rem] rounded-full bg-white shadow-sm ring-1 ring-black/5 transition-[translate,width] duration-200 ease-out-expo group-data-[pressed]/switch:w-[1.625rem] group-data-[selected]/switch:translate-x-[1.125rem] group-data-[selected]/switch:group-data-[pressed]/switch:translate-x-[0.875rem]" />
              </span>
            }
          />
        </SwitchButton>
      </SwitchField>
    </Wrap>
  )
}

export interface GroupedListOptionProps extends RowContentProps {
  /** Value reported to the section's onChange. */
  value: string
  isDisabled?: boolean
  className?: string
}

/** A checkmark choice inside a \`selectionMode="single"\` section. Announced as a radio; arrow keys move between options. */
export function GroupedListOption({ value, isDisabled, className, ...content }: GroupedListOptionProps) {
  return (
    <RadioField value={value} isDisabled={isDisabled} className="group/row">
      <RadioButton className={cn(rowBase, rowPressable, "group/radio", className)}>
        <RowBody
          {...content}
          trailing={<Check aria-hidden className="size-[18px] shrink-0 scale-50 text-primary opacity-0 transition-[opacity,scale] duration-200 ease-spring group-data-[selected]/radio:scale-100 group-data-[selected]/radio:opacity-100" />}
        />
      </RadioButton>
    </RadioField>
  )
}
`;export{e as default};