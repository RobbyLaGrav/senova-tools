var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Autocomplete,
  Button as AriaButton,
  DropZone,
  FileTrigger,
  Header,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  TextArea,
  TextField,
  type Key,
} from "react-aria-components"
import { ArrowUp, AtSign, FileCode, FileSpreadsheet, FileText, Image as ImageIcon, Paperclip, Upload, X } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { itemStyles } from "@/components/ui/list-box"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"

export interface PromptAttachment {
  id: string
  name: string
  /** Size in bytes. */
  size?: number
  /** Drives the icon. Guessed from the name when omitted. */
  kind?: "image" | "pdf" | "code" | "sheet" | "file"
  /** 0-1 while uploading; omit when ready. */
  progress?: number
}

export interface PromptCommand {
  /** Typed after the slash, e.g. "summarize". */
  id: string
  label: string
  description?: string
  icon?: React.ReactNode
}

export interface PromptMention {
  id: string
  label: string
  description?: string
  icon?: React.ReactNode
  /** Section heading in the menu, e.g. "Files" or "People". */
  group?: string
}

export interface PromptSubmit {
  text: string
  attachments: PromptAttachment[]
  command: PromptCommand | null
}

export interface PromptInputProps {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  /** Enter (or the send button). Uncontrolled text, attachments and command clear afterwards. */
  onSubmit?: (message: PromptSubmit) => void
  /** While true, the send button becomes Stop. */
  isGenerating?: boolean
  onStop?: () => void
  placeholder?: string
  /** Slash commands, opened by typing "/" at the start of a word. */
  commands?: PromptCommand[]
  /** Things to @-mention: files, people, agents. */
  mentions?: PromptMention[]
  attachments?: PromptAttachment[]
  defaultAttachments?: PromptAttachment[]
  onAttachmentsChange?: (attachments: PromptAttachment[]) => void
  /** Accept files from the picker and drag and drop. Default true. */
  allowAttachments?: boolean
  /** A model chip for the toolbar, e.g. <ModelPicker variant="chip" />. */
  model?: React.ReactNode
  /** Extra toolbar controls placed after the built-in ones. */
  toolbar?: React.ReactNode
  /** Rows when empty / before scrolling. Default 1 / 8. */
  minRows?: number
  maxRows?: number
  isDisabled?: boolean
  autoFocus?: boolean
  className?: string
  "aria-label"?: string
}

const NAV_KEYS = new Set(["ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"])

const kindOf = (a: PromptAttachment): NonNullable<PromptAttachment["kind"]> => {
  if (a.kind) return a.kind
  const ext = a.name.split(".").pop()?.toLowerCase() ?? ""
  if (["png", "jpg", "jpeg", "gif", "webp", "heic", "svg"].includes(ext)) return "image"
  if (ext === "pdf") return "pdf"
  if (["csv", "xlsx", "xls", "tsv"].includes(ext)) return "sheet"
  if (["ts", "tsx", "js", "py", "go", "rs", "json", "md", "sql"].includes(ext)) return "code"
  return "file"
}

const fmtSize = (n?: number) => (n == null ? "" : n < 1024 ? \`\${n} B\` : n < 1024 ** 2 ? \`\${Math.round(n / 1024)} KB\` : \`\${(n / 1024 ** 2).toFixed(1)} MB\`)

const kindStyle = {
  image: { icon: ImageIcon, tile: "bg-chart-5/12 text-chart-5" },
  pdf: { icon: FileText, tile: "bg-chart-1/12 text-chart-1" },
  sheet: { icon: FileSpreadsheet, tile: "bg-chart-3/15 text-chart-3" },
  code: { icon: FileCode, tile: "bg-chart-2/12 text-chart-2" },
  file: { icon: FileText, tile: "bg-muted text-muted-foreground" },
}

/** One attached file as a removable chip with a type tile, name, size and upload progress. */
export function AttachmentChip({ attachment, onRemove, className }: { attachment: PromptAttachment; onRemove?: () => void; className?: string }) {
  const k = kindStyle[kindOf(attachment)]
  const Icon = k.icon
  const uploading = attachment.progress != null && attachment.progress < 1
  return (
    <span className={cn("group/chip relative flex h-11 max-w-56 animate-zoom-in items-center gap-2.5 rounded-xl border bg-background py-1.5 pl-1.5 pr-2.5 text-left shadow-xs", className)}>
      <span className={cn("relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg [&_svg]:size-4", k.tile)}>
        <Icon aria-hidden />
        {uploading ? (
          <svg aria-hidden viewBox="0 0 32 32" className="absolute inset-0 size-full -rotate-90 bg-background/70">
            <circle cx="16" cy="16" r="11" fill="none" strokeWidth="2.5" className="stroke-muted" />
            <circle cx="16" cy="16" r="11" fill="none" strokeWidth="2.5" strokeLinecap="round" stroke="currentColor" strokeDasharray={69.1} strokeDashoffset={69.1 * (1 - (attachment.progress ?? 0))} className="transition-[stroke-dashoffset] duration-300" />
          </svg>
        ) : null}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-[13px] font-medium leading-tight">{attachment.name}</span>
        <span className="text-[11px] leading-tight text-muted-foreground tabular-nums">{uploading ? \`Uploading \${Math.round((attachment.progress ?? 0) * 100)}%\` : fmtSize(attachment.size) || kindOf(attachment).toUpperCase()}</span>
      </span>
      {onRemove ? (
        <AriaButton
          aria-label={\`Remove \${attachment.name}\`}
          onPress={onRemove}
          className="absolute -right-1.5 -top-1.5 flex size-5 cursor-default items-center justify-center rounded-full border bg-background text-muted-foreground opacity-0 shadow-sm outline-none transition-opacity data-[hovered]:text-foreground data-[focus-visible]:opacity-100 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring group-hover/chip:opacity-100 [@media(hover:none)]:opacity-100"
        >
          <X className="size-3" />
        </AriaButton>
      ) : null}
    </span>
  )
}

function ToolbarButton({ label, children, onPress, isDisabled }: { label: string; children: React.ReactNode; onPress?: () => void; isDisabled?: boolean }) {
  return (
    <TooltipTrigger delay={500}>
      <AriaButton
        aria-label={label}
        onPress={onPress}
        isDisabled={isDisabled}
        className="flex size-8 cursor-default items-center justify-center rounded-full text-muted-foreground outline-none transition-colors data-[hovered]:bg-accent data-[hovered]:text-foreground data-[pressed]:bg-accent data-[disabled]:opacity-40 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring [&_svg]:size-4"
      >
        {children}
      </AriaButton>
      <Tooltip>{label}</Tooltip>
    </TooltipTrigger>
  )
}

let uid = 0

/**
 * The message composer for AI chat: grows with its content, attachments as chips (picker or drag and drop), a "/"
 * command menu and "@" mentions with full keyboard support, a model slot, and a send button that becomes Stop while
 * generating. Enter sends, Shift+Enter adds a line.
 */
export function PromptInput({
  value, defaultValue = "", onChange, onSubmit, isGenerating, onStop, placeholder = "Ask anything…", commands = [], mentions = [],
  attachments, defaultAttachments = [], onAttachmentsChange, allowAttachments = true, model, toolbar, minRows = 1, maxRows = 8,
  isDisabled, autoFocus, className, ...props
}: PromptInputProps) {
  const [textInternal, setTextInternal] = React.useState(defaultValue)
  const text = value ?? textInternal
  const [filesInternal, setFilesInternal] = React.useState<PromptAttachment[]>(defaultAttachments)
  const files = attachments ?? filesInternal
  const [command, setCommand] = React.useState<PromptCommand | null>(null)
  const [menu, setMenu] = React.useState<{ kind: "/" | "@"; start: number; query: string } | null>(null)
  const [focused, setFocused] = React.useState(false)
  const ref = React.useRef<HTMLTextAreaElement>(null)
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const listId = React.useId()
  const composing = React.useRef(false)

  const setText = (t: string) => { if (value === undefined) setTextInternal(t); onChange?.(t) }
  const setFiles = (f: PromptAttachment[]) => { if (attachments === undefined) setFilesInternal(f); onAttachmentsChange?.(f) }

  const matches = React.useMemo(() => {
    if (!menu) return []
    const q = menu.query.toLowerCase()
    if (menu.kind === "/") return commands.filter((c) => c.id.toLowerCase().includes(q) || c.label.toLowerCase().includes(q)).slice(0, 8)
    return mentions.filter((m) => m.label.toLowerCase().includes(q)).slice(0, 8)
  }, [menu, commands, mentions])
  const open = focused && !!menu && matches.length > 0
  const openRef = React.useRef(open)
  openRef.current = open

  const detect = (el: HTMLTextAreaElement) => {
    const caret = el.selectionStart ?? 0
    const before = el.value.slice(0, caret)
    const m = /(^|\\s)([/@])([^\\s/@]{0,30})$/.exec(before)
    if (m && (m[2] === "@" ? mentions.length : commands.length && !command)) {
      setMenu({ kind: m[2] as "/" | "@", start: caret - m[3].length - 1, query: m[3] })
    } else setMenu(null)
  }

  React.useEffect(() => {
    const el = ref.current
    if (el && document.activeElement === el) detect(el)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  // Grow with the content between minRows and maxRows.
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const cs = window.getComputedStyle(el)
    const line = parseFloat(cs.lineHeight) || 24
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)
    el.style.height = "auto"
    const max = line * maxRows + pad
    el.style.height = \`\${Math.min(max, Math.max(line * minRows + pad, el.scrollHeight))}px\`
    el.style.overflowY = el.scrollHeight > max + 1 ? "auto" : "hidden"
  }, [text, minRows, maxRows])

  // While the menu is closed, arrow keys move the caret natively (Autocomplete would otherwise capture them).
  React.useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const onKey = (e: KeyboardEvent) => {
      if (e.target !== ref.current) return
      if (!openRef.current && NAV_KEYS.has(e.key)) e.stopPropagation()
      if (openRef.current && e.key === "Escape") { e.stopPropagation(); e.preventDefault(); setMenu(null) }
    }
    wrap.addEventListener("keydown", onKey, true)
    return () => wrap.removeEventListener("keydown", onKey, true)
  }, [])

  const canSend = !isDisabled && !isGenerating && (text.trim().length > 0 || files.length > 0 || !!command) && !files.some((f) => f.progress != null && f.progress < 1)

  const submit = () => {
    if (!canSend) return
    onSubmit?.({ text: text.trim(), attachments: files, command })
    if (value === undefined) setTextInternal("")
    onChange?.("")
    if (attachments === undefined) setFilesInternal([])
    setCommand(null)
    setMenu(null)
  }

  const pick = (key: Key) => {
    const el = ref.current
    if (!menu || !el) return
    const caret = el.selectionStart ?? text.length
    if (menu.kind === "/") {
      const cmd = commands.find((c) => c.id === key)
      if (!cmd) return
      setCommand(cmd)
      const next = text.slice(0, menu.start) + text.slice(caret)
      setText(next.replace(/^\\s+/, ""))
      setMenu(null)
      requestAnimationFrame(() => { el.focus(); el.setSelectionRange(menu.start, menu.start) })
      return
    }
    const m = mentions.find((x) => x.id === key)
    if (!m) return
    const insert = \`@\${m.label} \`
    setText(text.slice(0, menu.start) + insert + text.slice(caret))
    setMenu(null)
    const pos = menu.start + insert.length
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(pos, pos) })
  }

  const insertTrigger = (ch: "@" | "/") => {
    const el = ref.current
    if (!el) return
    const caret = el.selectionStart ?? text.length
    const needsSpace = caret > 0 && !/\\s/.test(text[caret - 1] ?? "")
    const ins = (needsSpace ? " " : "") + ch
    setText(text.slice(0, caret) + ins + text.slice(caret))
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(caret + ins.length, caret + ins.length) })
  }

  const addFiles = (list: File[]) => {
    if (!list.length) return
    setFiles([...files, ...list.map((f) => ({ id: \`att-\${++uid}\`, name: f.name, size: f.size }))])
  }

  const groups = React.useMemo(() => {
    if (!menu) return []
    if (menu.kind === "/") return [{ name: "Commands", items: matches }]
    const by = new Map<string, PromptMention[]>()
    for (const m of matches as PromptMention[]) {
      const g = m.group ?? "Mention"
      by.set(g, [...(by.get(g) ?? []), m])
    }
    return [...by].map(([name, items]) => ({ name, items }))
  }, [menu, matches])

  const body = (
    <div
      ref={wrapRef}
      className={cn(
        "group/composer relative flex w-full flex-col rounded-[22px] border bg-card text-card-foreground shadow-sm transition-[border-color,box-shadow] duration-200",
        "focus-within:border-foreground/20 focus-within:shadow-md focus-within:ring-4 focus-within:ring-ring/10",
        isDisabled && "opacity-60",
      )}
    >
      <Autocomplete inputValue={text} onInputChange={setText} filter={() => true}>
        {open ? (
          <div className="absolute inset-x-2 bottom-full z-50 mb-2 animate-slide-in-bottom rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg sm:right-auto sm:w-80">
            <ListBox id={listId} aria-label={menu?.kind === "/" ? "Commands" : "Mentions"} onAction={pick} className="max-h-64 overflow-auto outline-none">
              {groups.map((g) => (
                <ListBoxSection key={g.name} id={g.name}>
                  <Header className="flex items-center justify-between px-2 pb-1 pt-1.5 text-[11px] font-medium text-muted-foreground">
                    {g.name}
                    {menu?.kind === "/" ? <span className="font-normal">↑↓ to move · ⏎ to pick</span> : null}
                  </Header>
                  {g.items.map((it) => (
                    <ListBoxItem key={it.id} id={it.id} textValue={it.label} className={cn(itemStyles, "gap-2.5 py-1.5")}>
                      <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-md border bg-background [&_svg]:size-3.5">
                        {it.icon ?? (menu?.kind === "/" ? <span className="font-mono text-xs">/</span> : <AtSign />)}
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate font-medium leading-tight">{menu?.kind === "/" ? <span className="font-mono text-[13px]">/{it.id}</span> : it.label}</span>
                        {it.description ? <span className="truncate text-xs text-muted-foreground group-data-[focused]:text-accent-foreground/70">{it.description}</span> : null}
                      </span>
                    </ListBoxItem>
                  ))}
                </ListBoxSection>
              ))}
            </ListBox>
          </div>
        ) : null}
        {files.length ? (
          <div className="flex flex-wrap gap-2 px-3 pt-3">
            {files.map((f) => <AttachmentChip key={f.id} attachment={f} onRemove={() => setFiles(files.filter((x) => x.id !== f.id))} />)}
          </div>
        ) : null}
        <TextField aria-label={props["aria-label"] ?? "Message"} isDisabled={isDisabled} className="flex items-start gap-1 px-3 pt-3">
          {command ? (
            <span className="mt-[3px] inline-flex h-6 shrink-0 animate-zoom-in items-center gap-1 rounded-md bg-primary/10 pl-2 pr-1 font-mono text-[13px] font-medium text-primary">
              /{command.id}
              <AriaButton
                aria-label={\`Remove /\${command.id}\`}
                onPress={() => { setCommand(null); ref.current?.focus() }}
                className="flex size-4 cursor-default items-center justify-center rounded outline-none data-[hovered]:bg-primary/15 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
              >
                <X className="size-3" />
              </AriaButton>
            </span>
          ) : null}
          <TextArea
            ref={ref}
            rows={minRows}
            autoFocus={autoFocus}
            placeholder={command ? command.description ?? placeholder : placeholder}
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            onSelect={(e) => detect(e.currentTarget)}
            onKeyUp={(e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") detect(e.currentTarget) }}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => { if (document.activeElement !== ref.current) { setFocused(false); setMenu(null) } }, 120)}
            onCompositionStart={() => { composing.current = true }}
            onCompositionEnd={() => { composing.current = false }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !composing.current && !openRef.current) { e.preventDefault(); submit() }
              if (e.key === "Backspace" && command && (e.currentTarget.selectionStart ?? 0) === 0 && (e.currentTarget.selectionEnd ?? 0) === 0) setCommand(null)
            }}
            className="min-h-6 w-full flex-1 resize-none bg-transparent px-1 py-0.5 text-[15px] leading-6 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
          />
        </TextField>
      </Autocomplete>
      <div className="flex items-center gap-1 p-2 pt-1.5">
        {allowAttachments ? (
          <FileTrigger allowsMultiple onSelect={(list) => addFiles(list ? Array.from(list) : [])}>
            <ToolbarButton label="Attach files" isDisabled={isDisabled}><Paperclip /></ToolbarButton>
          </FileTrigger>
        ) : null}
        {mentions.length ? <ToolbarButton label="Mention a file or person" onPress={() => insertTrigger("@")} isDisabled={isDisabled}><AtSign /></ToolbarButton> : null}
        {commands.length ? (
          <ToolbarButton label="Commands" onPress={() => insertTrigger("/")} isDisabled={isDisabled || !!command}>
            <span className="font-mono text-[15px] leading-none">/</span>
          </ToolbarButton>
        ) : null}
        {model ? <span className="ml-0.5 flex items-center border-l pl-1.5">{model}</span> : null}
        {toolbar}
        <span className="ml-auto hidden pr-2 text-[11px] text-muted-foreground opacity-0 transition-opacity group-focus-within/composer:opacity-100 sm:inline">
          <kbd className="font-sans">⏎</kbd> send · <kbd className="font-sans">⇧⏎</kbd> new line
        </span>
        {isGenerating ? (
          <TooltipTrigger delay={300}>
            <AriaButton
              aria-label="Stop generating"
              onPress={onStop}
              className="relative ml-auto flex size-9 shrink-0 cursor-default items-center justify-center rounded-full bg-foreground text-background outline-none transition-transform data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring sm:ml-0"
            >
              <span aria-hidden className="absolute -inset-[3px] animate-spin rounded-full border-2 border-transparent border-t-foreground/40 [animation-duration:1.2s]" />
              <span className="size-3 rounded-[3px] bg-current" />
            </AriaButton>
            <Tooltip>Stop</Tooltip>
          </TooltipTrigger>
        ) : (
          <TooltipTrigger delay={300}>
            <AriaButton
              aria-label="Send message"
              onPress={submit}
              isDisabled={!canSend}
              className={cn(
                "ml-auto flex size-9 shrink-0 cursor-default items-center justify-center rounded-full outline-none transition-[background-color,color,transform] duration-200 sm:ml-0",
                "bg-primary text-primary-foreground shadow-sm shadow-primary/25 data-[hovered]:bg-primary/90 data-[pressed]:scale-95 data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring",
                "data-[disabled]:bg-muted data-[disabled]:text-muted-foreground data-[disabled]:shadow-none",
              )}
            >
              <ArrowUp className="size-[18px]" strokeWidth={2.25} />
            </AriaButton>
            <Tooltip shortcut="⏎">Send</Tooltip>
          </TooltipTrigger>
        )}
      </div>
    </div>
  )

  if (!allowAttachments) return <div data-slot="prompt-input" className={cn("w-full", className)}>{body}</div>

  return (
    <DropZone
      data-slot="prompt-input"
      aria-label="Drop files to attach"
      getDropOperation={() => "copy"}
      onDrop={async (e) => {
        const out: File[] = []
        for (const item of e.items) if (item.kind === "file") out.push(await item.getFile())
        addFiles(out)
      }}
      className={cn("group/drop relative w-full outline-none", className)}
    >
      {body}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden items-center justify-center gap-2 rounded-[22px] border-2 border-dashed border-primary bg-primary/5 text-sm font-medium text-primary backdrop-blur-[1px] group-data-[drop-target]/drop:flex">
        <Upload className="size-4" /> Drop to attach
      </div>
    </DropZone>
  )
}
`;export{e as default};