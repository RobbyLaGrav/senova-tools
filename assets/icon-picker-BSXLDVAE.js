var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Button as AriaButton,
  Dialog,
  DialogTrigger,
  Input as AriaInput,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  Popover as AriaPopover,
  SearchField,
  type Key,
} from "react-aria-components"
import { ChevronsUpDown, type Icon as LucideIcon } from "@/components/ui/icons"
import { Activity, AlarmClock, Anchor, Archive, ArrowRight, Atom, Award, Battery, Flask as Beaker, Bell, Bike, Binoculars, Bluetooth, Book, Bookmark, Bot, Box, Brain, Briefcase, Brush, Bug, Building, Cake, Calculator, Calendar, Camera, Car, Carrot, Cat, BarChart3 as ChartBar, LineChart as ChartLine, PieChart as ChartPie, Check, Cherry, Circle, Clapperboard, Clipboard, Clock, Cloud, CloudRain, Code, Coffee, Settings as Cog, Compass, Cookie, Cpu, CreditCard, Crown, Database, Diamond, Dice as Dices, Dog, Download, Droplet, Dumbbell, Egg, Feather, File, Film, Filter, Fish, Flag, Flame, Flask as FlaskConical, Flower as Flower2, Folder, Footprints, Gamepad as Gamepad2, Gem, Ghost, Gift, GitBranch, Glasses, Globe, GraduationCap, Hammer, HandHeart, Handshake, Hash, Headphones, Heart, HeartPulse, Hourglass, Home as House, IceCream as IceCreamCone, Image, Inbox, Kanban, Key as KeyIcon, Keyboard, Lamp, Landmark, Languages, Laptop, Layers, LayoutGrid, Leaf, Library, LifeBuoy, Lightbulb, Link, Lock, Magnet, Mail, Map, MapPin, Medal, Megaphone, MessageCircle, Mic, Microscope, Monitor, Moon, Mountain, Music, Navigation, Newspaper, Notebook, Orbit, Package, Brush as Paintbrush, Palette, Paperclip, PartyPopper, PenTool, Phone, Pizza, Plane, Plug, Podcast, Presentation, Printer, Puzzle, Radio, Receipt, Recycle, Rocket, Rss, Ruler, Sailboat, Save, School, Scissors, Search, Send, Server, Settings, Shield, Shirt, ShoppingBag, ShoppingCart, Smartphone, Smile, Snowflake, Sofa, Sparkles, Speaker, Sprout, Star, Stethoscope, Store, Sun, Sword, Tag, Target, Tent, Terminal, Thermometer, ThumbsUp, Ticket, Timer, Train as TrainFront, Trash2, Tree as TreePine, Trophy, Truck, Tv, Umbrella, Upload, User, Users, Utensils, Video, Vote, Wallet, WandSparkles, Watch, Waves, Wifi, Wind, Wine, Wrench, Zap } from "@/components/ui/icons"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/field"
import { popoverSurface } from "@/components/ui/popover"

/** The icon set offered by the picker, keyed by lucide name. Extend or replace it via the \`icons\` prop. */
export const PICKER_ICONS: Record<string, LucideIcon> = {
  "activity": Activity,
  "alarm-clock": AlarmClock,
  "anchor": Anchor,
  "archive": Archive,
  "arrow-right": ArrowRight,
  "atom": Atom,
  "award": Award,
  "battery": Battery,
  "beaker": Beaker,
  "bell": Bell,
  "bike": Bike,
  "binoculars": Binoculars,
  "bluetooth": Bluetooth,
  "book": Book,
  "bookmark": Bookmark,
  "bot": Bot,
  "box": Box,
  "brain": Brain,
  "briefcase": Briefcase,
  "brush": Brush,
  "bug": Bug,
  "building": Building,
  "cake": Cake,
  "calculator": Calculator,
  "calendar": Calendar,
  "camera": Camera,
  "car": Car,
  "carrot": Carrot,
  "cat": Cat,
  "chart-bar": ChartBar,
  "chart-line": ChartLine,
  "chart-pie": ChartPie,
  "check": Check,
  "cherry": Cherry,
  "circle": Circle,
  "clapperboard": Clapperboard,
  "clipboard": Clipboard,
  "clock": Clock,
  "cloud": Cloud,
  "cloud-rain": CloudRain,
  "code": Code,
  "coffee": Coffee,
  "cog": Cog,
  "compass": Compass,
  "cookie": Cookie,
  "cpu": Cpu,
  "credit-card": CreditCard,
  "crown": Crown,
  "database": Database,
  "diamond": Diamond,
  "dices": Dices,
  "dog": Dog,
  "download": Download,
  "droplet": Droplet,
  "dumbbell": Dumbbell,
  "egg": Egg,
  "feather": Feather,
  "file": File,
  "film": Film,
  "filter": Filter,
  "fish": Fish,
  "flag": Flag,
  "flame": Flame,
  "flask-conical": FlaskConical,
  "flower-2": Flower2,
  "folder": Folder,
  "footprints": Footprints,
  "gamepad-2": Gamepad2,
  "gem": Gem,
  "ghost": Ghost,
  "gift": Gift,
  "git-branch": GitBranch,
  "glasses": Glasses,
  "globe": Globe,
  "graduation-cap": GraduationCap,
  "hammer": Hammer,
  "hand-heart": HandHeart,
  "handshake": Handshake,
  "hash": Hash,
  "headphones": Headphones,
  "heart": Heart,
  "heart-pulse": HeartPulse,
  "hourglass": Hourglass,
  "house": House,
  "ice-cream-cone": IceCreamCone,
  "image": Image,
  "inbox": Inbox,
  "kanban": Kanban,
  "key": KeyIcon,
  "keyboard": Keyboard,
  "lamp": Lamp,
  "landmark": Landmark,
  "languages": Languages,
  "laptop": Laptop,
  "layers": Layers,
  "layout-grid": LayoutGrid,
  "leaf": Leaf,
  "library": Library,
  "life-buoy": LifeBuoy,
  "lightbulb": Lightbulb,
  "link": Link,
  "lock": Lock,
  "magnet": Magnet,
  "mail": Mail,
  "map": Map,
  "map-pin": MapPin,
  "medal": Medal,
  "megaphone": Megaphone,
  "message-circle": MessageCircle,
  "mic": Mic,
  "microscope": Microscope,
  "monitor": Monitor,
  "moon": Moon,
  "mountain": Mountain,
  "music": Music,
  "navigation": Navigation,
  "newspaper": Newspaper,
  "notebook": Notebook,
  "orbit": Orbit,
  "package": Package,
  "paintbrush": Paintbrush,
  "palette": Palette,
  "paperclip": Paperclip,
  "party-popper": PartyPopper,
  "pen-tool": PenTool,
  "phone": Phone,
  "pizza": Pizza,
  "plane": Plane,
  "plug": Plug,
  "podcast": Podcast,
  "presentation": Presentation,
  "printer": Printer,
  "puzzle": Puzzle,
  "radio": Radio,
  "receipt": Receipt,
  "recycle": Recycle,
  "rocket": Rocket,
  "rss": Rss,
  "ruler": Ruler,
  "sailboat": Sailboat,
  "save": Save,
  "school": School,
  "scissors": Scissors,
  "search": Search,
  "send": Send,
  "server": Server,
  "settings": Settings,
  "shield": Shield,
  "shirt": Shirt,
  "shopping-bag": ShoppingBag,
  "shopping-cart": ShoppingCart,
  "smartphone": Smartphone,
  "smile": Smile,
  "snowflake": Snowflake,
  "sofa": Sofa,
  "sparkles": Sparkles,
  "speaker": Speaker,
  "sprout": Sprout,
  "star": Star,
  "stethoscope": Stethoscope,
  "store": Store,
  "sun": Sun,
  "sword": Sword,
  "tag": Tag,
  "target": Target,
  "tent": Tent,
  "terminal": Terminal,
  "thermometer": Thermometer,
  "thumbs-up": ThumbsUp,
  "ticket": Ticket,
  "timer": Timer,
  "train-front": TrainFront,
  "trash-2": Trash2,
  "tree-pine": TreePine,
  "trophy": Trophy,
  "truck": Truck,
  "tv": Tv,
  "umbrella": Umbrella,
  "upload": Upload,
  "user": User,
  "users": Users,
  "utensils": Utensils,
  "video": Video,
  "vote": Vote,
  "wallet": Wallet,
  "wand-sparkles": WandSparkles,
  "watch": Watch,
  "waves": Waves,
  "wifi": Wifi,
  "wind": Wind,
  "wine": Wine,
  "wrench": Wrench,
  "zap": Zap,
}

const humanize = (name: string) => name.replace(/-\\d+$/, "").replace(/-/g, " ")

export interface IconGridProps {
  value?: string | null
  onChange?: (name: string) => void
  icons?: Record<string, LucideIcon>
  columns?: number
  autoFocus?: boolean
  className?: string
}

/** Inline searchable grid of icons. Arrow keys move in 2D, Enter or click selects. */
export function IconGrid({ value, onChange, icons = PICKER_ICONS, columns = 9, autoFocus, className }: IconGridProps) {
  const [query, setQuery] = React.useState("")
  const [hover, setHover] = React.useState<string | null>(null)
  const q = query.trim().toLowerCase()
  const names = Object.keys(icons).filter((n) => !q || humanize(n).includes(q) || n.includes(q))
  const label = hover ?? value ?? null
  return (
    <div className={cn("flex w-[22rem] flex-col", className)}>
      <SearchField aria-label="Search icons" value={query} onChange={setQuery} autoFocus={autoFocus} className="px-2 pt-2">
        <div className="flex h-9 items-center gap-2 rounded-lg bg-muted px-2.5 transition-shadow focus-within:ring-2 focus-within:ring-ring/50">
          <Search aria-hidden className="size-4 text-muted-foreground" />
          <AriaInput placeholder={\`Search \${Object.keys(icons).length} icons\`} className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70 [&::-webkit-search-cancel-button]:hidden" />
        </div>
      </SearchField>
      <AriaListBox
        aria-label="Icons"
        layout="grid"
        selectionMode="single"
        selectedKeys={value ? [value] : []}
        onSelectionChange={(keys) => {
          const k = [...(keys as Set<Key>)][0]
          if (k !== undefined) onChange?.(String(k))
        }}
        items={names.map((n) => ({ id: n }))}
        renderEmptyState={() => <p className="py-10 text-center text-sm text-muted-foreground">No icons match “{query.trim()}”</p>}
        style={{ gridTemplateColumns: \`repeat(\${columns}, minmax(0, 1fr))\` }}
        className="grid h-60 content-start gap-1 overflow-y-auto p-2 outline-none"
      >
        {(item) => {
          const Icon = icons[item.id]!
          return (
            <AriaListBoxItem
              id={item.id}
              textValue={humanize(item.id)}
              onHoverStart={() => setHover(item.id)}
              onHoverEnd={() => setHover(null)}
              className={cn(
                "flex aspect-square cursor-default items-center justify-center rounded-lg text-foreground/80 outline-none transition-[background-color,color,transform]",
                "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focused]:bg-accent data-[pressed]:scale-90 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
                "data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:shadow-sm",
              )}
            >
              <Icon aria-hidden className="size-[18px]" strokeWidth={1.75} />
            </AriaListBoxItem>
          )
        }}
      </AriaListBox>
      <div className="flex h-10 items-center justify-between border-t px-3 text-xs text-muted-foreground">
        <span className="truncate font-mono">{label ?? "Pick an icon"}</span>
        <span className="tabular-nums">{names.length} shown</span>
      </div>
    </div>
  )
}

export interface IconPickerProps extends Omit<IconGridProps, "className" | "autoFocus"> {
  label?: React.ReactNode
  defaultValue?: string | null
  placeholder?: string
  className?: string
}

/**
 * A button that opens a searchable grid of ~190 lucide icons in a popover. Value is the lucide kebab-case name ("rocket").
 * Use PICKER_ICONS[value] to render the chosen icon. For an inline grid use IconGrid.
 */
export function IconPicker({ label, value: valueProp, defaultValue = null, onChange, placeholder = "Choose icon", icons = PICKER_ICONS, className, ...props }: IconPickerProps) {
  const [inner, setInner] = React.useState<string | null>(defaultValue)
  const value = valueProp !== undefined ? valueProp : inner
  const [open, setOpen] = React.useState(false)
  const labelId = React.useId()
  const Icon = value ? icons[value] : undefined
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label ? <Label id={labelId}>{label}</Label> : null}
      <DialogTrigger isOpen={open} onOpenChange={setOpen}>
        <AriaButton
          aria-labelledby={label ? \`\${labelId} \${labelId}-v\` : undefined}
          className="flex h-9 w-full items-center gap-2.5 rounded-lg border border-input bg-background pl-1.5 pr-3 text-left text-sm shadow-xs outline-none transition-[border-color,box-shadow] data-[hovered]:border-foreground/25 data-[focus-visible]:border-ring data-[focus-visible]:ring-[3px] data-[focus-visible]:ring-ring/40"
        >
          <span className="flex size-6 items-center justify-center rounded-md bg-primary/10 text-primary">
            {Icon ? <Icon aria-hidden className="size-4" /> : <Search aria-hidden className="size-3.5 text-muted-foreground" />}
          </span>
          <span id={\`\${labelId}-v\`} className={cn("flex-1 truncate capitalize", !value && "normal-case text-muted-foreground/70")}>{value ? humanize(value) : placeholder}</span>
          <ChevronsUpDown aria-hidden className="size-4 text-muted-foreground" />
        </AriaButton>
        <AriaPopover placement="bottom start" offset={8} className={cn(popoverSurface, "overflow-hidden")}>
          <Dialog aria-label="Choose an icon" className="outline-none">
            <IconGrid
              {...props}
              autoFocus
              icons={icons}
              value={value}
              onChange={(name) => {
                setInner(name)
                onChange?.(name)
                setOpen(false)
              }}
            />
          </Dialog>
        </AriaPopover>
      </DialogTrigger>
    </div>
  )
}
`;export{e as default};