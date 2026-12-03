var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import * as React from "react"
import { Button as AriaButton } from "react-aria-components"
import { BarChart3, CalendarCheck, CreditCard, ListChecks, MessageCircle, Plus, RotateCcw, Sparkles, Zap } from "@/components/ui/icons"
import { HomeWidget, WidgetGallery, WidgetGrid, type HomeWidgetItem, type WidgetSize, type WidgetTemplate } from "@/components/ui/home-widget"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { useCountdown } from "@/components/ui/countdown"
import { DeviceFrame } from "@/components/ui/device-frame"
import { Kbd } from "@/components/ui/kbd"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { Sparkline } from "@/components/ui/sparkline"
import { cn } from "@/lib/utils"
import type { Meta } from "@/lib/meta"

export const meta = {
  title: "Home Widget",
  description: "Home-screen widgets in small, medium and large sizes on a 4-column grid, with an edit mode (long-press or Edit) where widgets jiggle, drag to reorder, move with keyboard buttons, remove with Undo and come back from a gallery sheet. Works in light and dark.",
  category: "Mobile",
  tags: ["mobile", "widgets", "home screen", "dashboard", "jiggle", "edit mode", "reorder", "drag and drop", "long press", "undo", "glance", "phone"],
  agent: "Use for glanceable phone dashboards. WidgetGrid takes \`items\` ({ id, size: 'small' | 'medium' | 'large', label }), \`onItemsChange\` (reorder, remove and undo all come through it) and \`renderItem\` (return a HomeWidget with title, icon, tone and your content). \`isEditing\`/\`onEditingChange\` control edit mode; \`contained\` keeps the Undo bar inside a phone frame. Add WidgetGallery (a contained BottomSheet) with \`templates\` and \`onAdd\` to add widgets back. For desktop dashboards use KpiCard or a BentoGrid instead.",
} satisfies Meta

type Kind = "booking" | "stats" | "todo" | "actions"
type Item = HomeWidgetItem & { kind: Kind }

const LABELS: Record<Kind, string> = { booking: "Next booking", stats: "Weekly spend", todo: "Home to-do", actions: "Quick actions" }

const START: Item[] = [
  { id: "w1", kind: "booking", size: "small", label: LABELS.booking },
  { id: "w2", kind: "actions", size: "small", label: LABELS.actions },
  { id: "w3", kind: "stats", size: "medium", label: LABELS.stats },
  { id: "w4", kind: "todo", size: "large", label: LABELS.todo },
]

const TEMPLATES: (WidgetTemplate & { id: Kind })[] = [
  { id: "booking", name: "Next booking", description: "A live countdown to your next visit and who's coming.", icon: <CalendarCheck />, tone: "info", sizes: ["small", "medium"] },
  { id: "stats", name: "Weekly spend", description: "What you spent on home services this week, by day.", icon: <BarChart3 />, tone: "success", sizes: ["medium", "small"] },
  { id: "todo", name: "Home to-do", description: "Jobs around the house; tick them off right here.", icon: <ListChecks />, tone: "warning", sizes: ["large", "medium"] },
  { id: "actions", name: "Quick actions", description: "Book, message your pro, pay or rebook in one tap.", icon: <Zap />, tone: "primary", sizes: ["small", "medium"] },
]

const SPEND = [0, 48, 0, 96, 22, 0, 48]
const DAYS = ["M", "T", "W", "T", "F", "S", "S"]

type Todo = { id: string; text: string; done: boolean }
const TODOS: Todo[] = [
  { id: "t1", text: "Book gutter cleaning", done: false },
  { id: "t2", text: "Replace smoke alarm battery", done: true },
  { id: "t3", text: "Get a quote for the fence", done: false },
  { id: "t4", text: "Service the boiler", done: false },
  { id: "t5", text: "Pay Marco's invoice", done: true },
]

function BookingWidget({ size, target, onAction }: { size: WidgetSize; target: number; onAction: (msg: string) => void }) {
  const left = useCountdown(target)
  const label = left ? (left.days ? \`\${left.days}d \${left.hours}h \${left.minutes}m\` : \`\${left.hours}h \${left.minutes}m\`) : "--"
  return (
    <HomeWidget title="Next" icon={<CalendarCheck />} tone="info" meta={size === "medium" ? "Thu 9:30" : undefined}>
      <div className="flex min-h-0 flex-1 gap-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="shrink-0 truncate text-[14px] font-semibold leading-tight">Deep clean</p>
          <p className="shrink-0 truncate text-[11px] text-muted-foreground">{size === "medium" ? "3 hrs · 18 Alder St" : "Thu 9:30 · Marco"}</p>
          <p className="mt-auto text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Starts in</p>
          <p className="whitespace-nowrap text-[17px] font-semibold leading-tight tracking-tight text-info tabular-nums" aria-live="off">{label}</p>
        </div>
        {size === "medium" ? (
          <div className="flex shrink-0 flex-col items-end justify-between gap-1.5">
            <span className="flex items-center gap-1.5">
              <span className="text-[12px] font-medium">Marco</span>
              <Avatar name="Marco Diaz" size="xs" status="online" />
            </span>
            <Button size="xs" variant="outline" className="h-6 rounded-full px-2.5 text-[11px]" onPress={() => onAction("Reschedule: pick a new time for Thu's deep clean")}>
              Reschedule
            </Button>
          </div>
        ) : null}
      </div>
    </HomeWidget>
  )
}

function StatsWidget({ size }: { size: WidgetSize }) {
  const total = SPEND.reduce((a, b) => a + b, 0)
  return (
    <HomeWidget title="This week" icon={<BarChart3 />} tone="success" meta={size === "medium" ? "3 jobs" : undefined}>
      {size === "medium" ? (
        <div className="flex min-h-0 flex-1 items-end gap-3">
          <div className="shrink-0">
            <p className="text-[24px] font-semibold leading-none tracking-tight tabular-nums">\${total}</p>
            <p className="mt-1 text-[11px] text-success">$36 under budget</p>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Sparkline type="bar" data={SPEND} width="100%" height={40} color="var(--color-success)" label="Spend per day this week" />
            <div aria-hidden className="flex justify-between px-0.5 text-[9px] font-medium text-muted-foreground">
              {DAYS.map((d, i) => <span key={i}>{d}</span>)}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col justify-end gap-1">
          <p className="text-[22px] font-semibold leading-none tracking-tight tabular-nums">\${total}</p>
          <Sparkline type="area" data={[180, 205, 160, 240, 190, 230, total]} width="100%" height={30} color="var(--color-success)" label="Weekly spend, last 7 weeks" />
        </div>
      )}
    </HomeWidget>
  )
}

function TodoWidget({ size, todos, onToggle }: { size: WidgetSize; todos: Todo[]; onToggle: (id: string) => void }) {
  const shown = size === "large" ? todos : todos.filter((t) => !t.done).slice(0, 2)
  const done = todos.filter((t) => t.done).length
  return (
    <HomeWidget title="Home to-do" icon={<ListChecks />} tone="warning" meta={\`\${done}/\${todos.length}\`}>
      <ul className="flex min-h-0 flex-1 flex-col gap-1 overflow-hidden">
        {shown.map((t) => (
          <li key={t.id} className="rounded-xl px-1.5 py-1.5 transition-colors hover:bg-muted/60">
            <Checkbox isSelected={t.done} onChange={() => onToggle(t.id)} className="[&_span]:transition-colors">
              <span className={cn("text-[13px] font-normal", t.done && "text-muted-foreground line-through")}>{t.text}</span>
            </Checkbox>
          </li>
        ))}
        {!shown.length ? <li className="px-1.5 py-2 text-[13px] text-muted-foreground">All done. Nice work.</li> : null}
      </ul>
      {size === "large" ? (
        <div className="mt-1 h-1.5 shrink-0 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="To-do progress" aria-valuenow={done} aria-valuemin={0} aria-valuemax={todos.length}>
          <div className="h-full rounded-full bg-warning transition-[width] duration-500 ease-out-expo" style={{ width: \`\${(done / todos.length) * 100}%\` }} />
        </div>
      ) : null}
    </HomeWidget>
  )
}

const ACTIONS = [
  { id: "book", label: "Book", icon: <Sparkles />, tone: "bg-primary text-primary-foreground", msg: "Booking: choose a service to start" },
  { id: "chat", label: "Message", icon: <MessageCircle />, tone: "bg-info/15 text-info", msg: "Opening your chat with Marco" },
  { id: "pay", label: "Pay", icon: <CreditCard />, tone: "bg-success/15 text-success", msg: "Paid $96.00 to Marco Diaz" },
  { id: "again", label: "Rebook", icon: <RotateCcw />, tone: "bg-warning/18 text-warning-foreground dark:text-warning", msg: "Rebooked: deep clean, Thu Dec 11 at 9:30" },
]

function ActionsWidget({ size, onAction }: { size: WidgetSize; onAction: (msg: string) => void }) {
  return (
    <HomeWidget className="p-2.5">
      <div className={cn("grid min-h-0 flex-1 gap-1.5", size === "medium" ? "grid-cols-4" : "grid-cols-2 grid-rows-2")}>
        {ACTIONS.map((a) => (
          <AriaButton
            key={a.id}
            onPress={() => onAction(a.msg)}
            aria-label={a.label}
            className="group/qa flex min-h-0 cursor-default flex-col items-center justify-center gap-1 rounded-2xl outline-none data-[hovered]:bg-muted/70 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring"
          >
            <span aria-hidden className={cn("flex size-8 items-center justify-center rounded-full transition-transform group-data-[pressed]/qa:scale-90 [&_svg]:size-4", a.tone)}>{a.icon}</span>
            <span aria-hidden className="text-[10px] font-medium text-muted-foreground">{a.label}</span>
          </AriaButton>
        ))}
      </div>
    </HomeWidget>
  )
}

export default function Example() {
  const [items, setItems] = React.useState<Item[]>(START)
  const [editing, setEditing] = React.useState(false)
  const [gallery, setGallery] = React.useState(false)
  const [todos, setTodos] = React.useState(TODOS)
  const [banner, setBanner] = React.useState<{ text: string; key: number } | null>(null)
  const [theme, setTheme] = React.useState<"system" | "light" | "dark">("system")
  const [target] = React.useState(() => Date.now() + ((38 * 60 + 22) * 60 + 14) * 1000)
  const nextId = React.useRef(10)

  React.useEffect(() => {
    if (!banner) return
    const t = setTimeout(() => setBanner(null), 2600)
    return () => clearTimeout(t)
  }, [banner])

  const notify = (text: string) => setBanner({ text, key: Date.now() })

  const render = (item: Item) => {
    if (item.kind === "booking") return <BookingWidget size={item.size} target={target} onAction={notify} />
    if (item.kind === "stats") return <StatsWidget size={item.size} />
    if (item.kind === "todo") return <TodoWidget size={item.size} todos={todos} onToggle={(id) => setTodos((ts) => ts.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))} />
    return <ActionsWidget size={item.size} onAction={notify} />
  }

  return (
    <div className="@container w-full">
      <div className="mx-auto flex w-fit items-center gap-10">
        <DeviceFrame width={300} className={theme === "system" ? undefined : theme}>
          <div className="relative size-full bg-gradient-to-b from-primary/12 via-background to-info/14">
            <div className="size-full overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <header className="flex items-end justify-between gap-2 px-4 pb-3 pt-11">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Sunday, Nov 30</p>
                  <h3 className="truncate text-[22px] font-semibold tracking-tight text-foreground">Good morning</h3>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {editing ? (
                    <Button size="icon-xs" variant="secondary" className="rounded-full" aria-label="Add a widget" onPress={() => setGallery(true)}>
                      <Plus />
                    </Button>
                  ) : null}
                  <Button size="xs" variant={editing ? "default" : "secondary"} className="rounded-full px-3" onPress={() => setEditing((e) => !e)}>
                    {editing ? "Done" : "Edit"}
                  </Button>
                </div>
              </header>
              <WidgetGrid
                aria-label="Home screen widgets"
                items={items}
                onItemsChange={setItems}
                renderItem={render}
                isEditing={editing}
                onEditingChange={setEditing}
                contained
                className="px-4 pb-24 pt-1"
              />
              {!items.length ? (
                <div className="mx-4 -mt-20 flex flex-col items-center gap-2 rounded-[22px] border border-dashed p-6 text-center">
                  <p className="text-[13px] text-muted-foreground">No widgets yet.</p>
                  <Button size="sm" className="rounded-full" onPress={() => setGallery(true)}><Plus /> Add a widget</Button>
                </div>
              ) : null}
            </div>

            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-10 h-10 bg-gradient-to-b from-background via-background/80 to-transparent" />
            {banner ? (
              <div key={banner.key} role="status" className="absolute inset-x-3 top-10 z-30 flex animate-slide-in-top items-center gap-2 rounded-2xl border bg-popover/95 px-3 py-2.5 text-[12px] font-medium text-popover-foreground shadow-lg backdrop-blur">
                <Zap aria-hidden className="size-3.5 shrink-0 text-primary" />
                <span className="min-w-0 flex-1">{banner.text}</span>
              </div>
            ) : null}

            <WidgetGallery
              contained
              isOpen={gallery}
              onOpenChange={setGallery}
              templates={TEMPLATES}
              onAdd={(t, size) => {
                const kind = t.id as Kind
                setItems((list) => [...list, { id: \`w\${nextId.current++}\`, kind, size, label: LABELS[kind] }])
                notify(\`Added \${t.name}\`)
              }}
            />
          </div>
        </DeviceFrame>

        <aside aria-label="About home widgets" className="hidden w-64 flex-col gap-5 @[720px]:flex">
          <div>
            <h4 className="text-sm font-semibold tracking-tight">Edit the home screen</h4>
            <ul className="mt-3 flex flex-col gap-2.5 text-[13px] text-muted-foreground">
              <li><span className="font-medium text-foreground">Long-press</span> any widget, or press Edit. Widgets jiggle.</li>
              <li><span className="font-medium text-foreground">Drag</span> to reorder, tap <span className="font-medium text-foreground">−</span> to remove (with Undo), <span className="font-medium text-foreground">+</span> to add from the gallery.</li>
              <li>Keyboard: <Kbd size="sm">Tab</Kbd> to a widget's move buttons, <Kbd size="sm">Esc</Kbd> when done.</li>
            </ul>
          </div>
          <div className="flex flex-col gap-2">
            <span id="hw-theme" className="text-xs font-medium text-muted-foreground">Phone appearance</span>
            <SegmentedControl aria-labelledby="hw-theme" size="sm" fullWidth value={theme} onChange={(v) => setTheme(v as "system" | "light" | "dark")}>
              <SegmentedControlItem value="system">Auto</SegmentedControlItem>
              <SegmentedControlItem value="light">Light</SegmentedControlItem>
              <SegmentedControlItem value="dark">Dark</SegmentedControlItem>
            </SegmentedControl>
          </div>
          <div className="flex flex-col gap-2 rounded-xl border bg-card p-3 text-[13px]">
            <p className="text-xs font-medium text-muted-foreground">Layout</p>
            <ol className="flex flex-col gap-1">
              {items.map((it, i) => (
                <li key={it.id} className="flex justify-between gap-2"><span>{i + 1}. {it.label}</span><span className="text-muted-foreground capitalize">{it.size}</span></li>
              ))}
            </ol>
            <Button size="xs" variant="outline" className="mt-1 self-start" isDisabled={items.map((i) => i.id + i.size).join() === START.map((i) => i.id + i.size).join()} onPress={() => { setItems(START); setEditing(false) }}>
              <RotateCcw /> Reset layout
            </Button>
          </div>
        </aside>
      </div>
    </div>
  )
}
`;export{e as default};