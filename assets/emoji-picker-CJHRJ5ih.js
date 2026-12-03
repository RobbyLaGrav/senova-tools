var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import {
  Input as AriaInput,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  SearchField,
  ToggleButton,
  ToggleButtonGroup,
  type Key,
} from "react-aria-components"
import { Apple, Car, Clock, Flag, Heart, Lightbulb, PawPrint, Search, Smile, Trophy } from "@/components/ui/icons"
import { cn } from "@/lib/utils"

export interface Emoji {
  char: string
  name: string
}

export interface EmojiCategory {
  id: string
  label: string
  icon: React.ReactNode
  emojis: Emoji[]
}

const parse = (s: string): Emoji[] => s.split("|").map((pair) => { const [char, name] = pair.split(":"); return { char: char!, name: name! } })

/** The built-in emoji set (about 230 common emoji). Pass your own \`categories\` to replace it. */
export const EMOJI_CATEGORIES: EmojiCategory[] = [
  { id: "smileys", label: "Smileys & people", icon: <Smile />, emojis: parse("😀:grinning|😃:smiley|😄:smile|😁:grin|😆:laughing|😅:sweat smile|🤣:rofl|😂:joy|🙂:slightly smiling|😉:wink|😊:blush|😇:innocent|🥰:smiling with hearts|😍:heart eyes|🤩:star struck|😘:kiss|😋:yum|😛:tongue|🤪:zany|🤨:raised eyebrow|🧐:monocle|🤓:nerd|😎:sunglasses|🥳:party|😏:smirk|😒:unamused|😔:pensive|😟:worried|😢:cry|😭:sob|😤:triumph|😡:rage|🤯:mind blown|😳:flushed|🥶:cold|😱:scream|🤔:thinking|🤫:shush|🙄:eye roll|😴:sleeping|🤤:drool|😷:mask|🤠:cowboy|👋:wave|👍:thumbs up|👎:thumbs down|👏:clap|🙌:raised hands|🙏:pray|💪:muscle|✌️:victory|🤝:handshake|👀:eyes|🫶:heart hands") },
  { id: "nature", label: "Animals & nature", icon: <PawPrint />, emojis: parse("🐶:dog|🐱:cat|🐭:mouse|🐹:hamster|🐰:rabbit|🦊:fox|🐻:bear|🐼:panda|🐨:koala|🐯:tiger|🦁:lion|🐮:cow|🐷:pig|🐸:frog|🐵:monkey|🐔:chicken|🐧:penguin|🐦:bird|🦉:owl|🦄:unicorn|🐝:bee|🦋:butterfly|🐢:turtle|🐙:octopus|🐬:dolphin|🐳:whale|🌵:cactus|🌲:evergreen|🌴:palm tree|🍀:four leaf clover|🍁:maple leaf|🌸:cherry blossom|🌻:sunflower|🌈:rainbow|⭐:star|🌙:moon|☀️:sun|⚡:lightning|❄️:snowflake|🔥:fire|🌊:wave water") },
  { id: "food", label: "Food & drink", icon: <Apple />, emojis: parse("🍏:green apple|🍎:apple|🍐:pear|🍊:orange|🍋:lemon|🍌:banana|🍉:watermelon|🍇:grapes|🍓:strawberry|🫐:blueberries|🍒:cherries|🍑:peach|🥭:mango|🍍:pineapple|🥥:coconut|🥑:avocado|🍅:tomato|🌶️:hot pepper|🌽:corn|🥐:croissant|🍞:bread|🧀:cheese|🍳:cooking|🥞:pancakes|🍔:burger|🍟:fries|🍕:pizza|🌮:taco|🍣:sushi|🍜:ramen|🍩:doughnut|🍪:cookie|🎂:birthday cake|🍫:chocolate|🍿:popcorn|☕:coffee|🍵:tea|🧋:bubble tea|🍺:beer|🍷:wine|🥂:cheers") },
  { id: "activities", label: "Activities", icon: <Trophy />, emojis: parse("⚽:soccer|🏀:basketball|🏈:football|⚾:baseball|🎾:tennis|🏐:volleyball|🏓:ping pong|🏸:badminton|⛳:golf|🏹:archery|🎣:fishing|🥊:boxing|🎽:running shirt|🛹:skateboard|⛷️:skier|🏂:snowboarder|🏋️:weightlifting|🧘:yoga|🚴:cycling|🏆:trophy|🥇:gold medal|🎯:bullseye|🎮:video game|🎲:dice|🧩:puzzle|🎨:art|🎬:clapper|🎤:microphone|🎧:headphones|🎸:guitar|🎹:piano|🥁:drum") },
  { id: "travel", label: "Travel & places", icon: <Car />, emojis: parse("🚗:car|🚕:taxi|🚌:bus|🏎️:race car|🚓:police car|🚑:ambulance|🚒:fire engine|🚲:bicycle|🛵:scooter|🚂:train|✈️:airplane|🚀:rocket|🛸:ufo|🚁:helicopter|⛵:sailboat|🚢:ship|🗺️:map|🧭:compass|🏔️:mountain|🏕️:camping|🏖️:beach|🏝️:island|🏠:house|🏢:office|🏰:castle|🗼:tower|🗽:statue of liberty|🎡:ferris wheel|🌋:volcano|🌃:night city") },
  { id: "objects", label: "Objects", icon: <Lightbulb />, emojis: parse("⌚:watch|📱:phone|💻:laptop|⌨️:keyboard|🖥️:desktop|🖨️:printer|📷:camera|🎥:movie camera|📺:tv|⏰:alarm clock|🔋:battery|🔌:plug|💡:light bulb|🔦:flashlight|💸:money wings|💰:money bag|💳:credit card|💎:gem|🔧:wrench|🔨:hammer|⚙️:gear|🔒:lock|🔑:key|📦:package|✉️:envelope|📅:calendar|📌:pushpin|📎:paperclip|✏️:pencil|📝:memo|📚:books|🔍:magnifying glass|🎁:gift|🎈:balloon|🎉:tada") },
  { id: "symbols", label: "Symbols", icon: <Heart />, emojis: parse("❤️:red heart|🧡:orange heart|💛:yellow heart|💚:green heart|💙:blue heart|💜:purple heart|🖤:black heart|🤍:white heart|💔:broken heart|💯:hundred|✅:check mark|❌:cross mark|⚠️:warning|❓:question|❗:exclamation|💤:zzz|💬:speech balloon|💭:thought balloon|🔔:bell|🎵:music note|➕:plus|➖:minus|✨:sparkles|🔴:red circle|🟢:green circle|🔵:blue circle|⬆️:up arrow|⬇️:down arrow|🔁:repeat|♻️:recycle") },
  { id: "flags", label: "Flags", icon: <Flag />, emojis: parse("🏁:checkered flag|🚩:red flag|🏳️:white flag|🏴:black flag|🏳️‍🌈:rainbow flag|🇺🇸:united states|🇬🇧:united kingdom|🇨🇦:canada|🇩🇪:germany|🇫🇷:france|🇪🇸:spain|🇮🇹:italy|🇳🇱:netherlands|🇸🇪:sweden|🇯🇵:japan|🇰🇷:south korea|🇨🇳:china|🇮🇳:india|🇧🇷:brazil|🇲🇽:mexico|🇦🇺:australia|🇿🇦:south africa|🇳🇬:nigeria|🇺🇦:ukraine") },
]

const RECENT_KEY = "senova-emoji-recent"

export interface EmojiPickerProps {
  /** Called when an emoji is chosen (click, Enter or Space). */
  onSelect?: (emoji: Emoji) => void
  categories?: EmojiCategory[]
  /** How many recent emoji to remember (stored in localStorage). 0 disables. */
  recentLimit?: number
  /** Columns in the grid. */
  columns?: number
  autoFocus?: boolean
  className?: string
}

/**
 * An emoji picker: search, category tabs, recently used and a keyboard-navigable grid (arrow keys move in 2D, Enter picks).
 * Put it inside a Popover for a reaction button. Emoji data is built in and replaceable via \`categories\`.
 */
export function EmojiPicker({ onSelect, categories = EMOJI_CATEGORIES, recentLimit = 16, columns = 8, autoFocus, className }: EmojiPickerProps) {
  const [query, setQuery] = React.useState("")
  const [recent, setRecent] = React.useState<Emoji[]>([])
  const [category, setCategory] = React.useState<string>(categories[0]!.id)
  const [preview, setPreview] = React.useState<Emoji | null>(null)

  React.useEffect(() => {
    if (!recentLimit) return
    try {
      const saved = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]") as Emoji[]
      if (Array.isArray(saved) && saved.length) {
        setRecent(saved.slice(0, recentLimit))
        setCategory("recent")
      }
    } catch {
      // Storage unavailable: recents just won't persist.
    }
  }, [recentLimit])

  const all = React.useMemo(() => categories.flatMap((c) => c.emojis), [categories])
  const tabs: EmojiCategory[] = recent.length ? [{ id: "recent", label: "Recently used", icon: <Clock />, emojis: recent }, ...categories] : categories
  const active = tabs.find((t) => t.id === category) ?? tabs[0]!
  const q = query.trim().toLowerCase()
  const shown = q ? all.filter((e) => e.name.includes(q)) : active.emojis
  const byChar = React.useMemo(() => new Map([...all, ...recent].map((e) => [e.char, e])), [all, recent])

  const pick = (key: Key) => {
    const emoji = byChar.get(String(key))
    if (!emoji) return
    onSelect?.(emoji)
    if (!recentLimit) return
    const next = [emoji, ...recent.filter((e) => e.char !== emoji.char)].slice(0, recentLimit)
    setRecent(next)
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next))
    } catch {
      // ignore
    }
  }

  return (
    <div className={cn("flex w-[22rem] flex-col overflow-hidden rounded-xl border bg-popover text-popover-foreground", className)}>
      <div className="p-2 pb-0">
        <SearchField aria-label="Search emoji" value={query} onChange={setQuery} autoFocus={autoFocus} className="group">
          <div className="flex h-9 items-center gap-2 rounded-lg bg-muted px-2.5 transition-shadow focus-within:ring-2 focus-within:ring-ring/50">
            <Search aria-hidden className="size-4 text-muted-foreground" />
            <AriaInput placeholder="Search emoji" className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70 [&::-webkit-search-cancel-button]:hidden" />
          </div>
        </SearchField>
      </div>
      <ToggleButtonGroup
        aria-label="Emoji categories"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={q ? [] : [active.id]}
        onSelectionChange={(keys) => {
          const k = [...keys][0]
          if (k !== undefined) {
            setCategory(String(k))
            setQuery("")
          }
        }}
        className="flex gap-0.5 border-b px-2 py-1.5"
      >
        {tabs.map((t) => (
          <ToggleButton
            key={t.id}
            id={t.id}
            aria-label={t.label}
            className={cn(
              "relative inline-flex size-8 cursor-default items-center justify-center rounded-md text-muted-foreground outline-none transition-colors [&_svg]:size-4",
              "data-[hovered]:bg-accent data-[hovered]:text-foreground data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
              "data-[selected]:bg-primary/10 data-[selected]:text-primary",
            )}
          >
            {t.icon}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <p className="px-3 pb-1 pt-2 text-xs font-medium text-muted-foreground">{q ? \`Results for “\${query.trim()}”\` : active.label}</p>
      <AriaListBox
        aria-label={q ? "Search results" : active.label}
        layout="grid"
        items={shown.map((e) => ({ id: e.char, ...e }))}
        onAction={pick}
        renderEmptyState={() => <div className="flex h-full flex-col items-center justify-center gap-1 py-10 text-sm text-muted-foreground"><span className="text-2xl">🔍</span>No emoji found</div>}
        style={{ gridTemplateColumns: \`repeat(\${columns}, minmax(0, 1fr))\` }}
        className="grid h-56 content-start gap-0.5 overflow-y-auto px-2 pb-2 outline-none"
      >
        {(e) => (
          <AriaListBoxItem
            id={e.id}
            textValue={e.name}
            onHoverStart={() => setPreview(e)}
            onFocus={() => setPreview(e)}
            className={cn(
              "flex aspect-square cursor-default select-none items-center justify-center rounded-lg text-[1.35rem] leading-none outline-none transition-[background-color,transform]",
              "data-[hovered]:bg-accent data-[focused]:bg-accent data-[pressed]:scale-90 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring",
            )}
          >
            {e.char}
          </AriaListBoxItem>
        )}
      </AriaListBox>
      <div className="flex h-11 items-center gap-2.5 border-t bg-muted/40 px-3">
        {preview ? (
          <>
            <span className="text-2xl leading-none">{preview.char}</span>
            <span className="truncate text-sm capitalize text-foreground/80">{preview.name}</span>
          </>
        ) : (
          <span className="text-xs text-muted-foreground">Hover or use arrow keys to preview</span>
        )}
      </div>
    </div>
  )
}
`;export{e as default};