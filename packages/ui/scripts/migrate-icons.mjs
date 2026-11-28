// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
//
// Moves imports from "lucide-react" to Senova Icons ("@/components/ui/icons"), keeping local names, mapping
// lucide synonyms (CircleAlert, House, Loader2...) onto Senova names.
//   node scripts/migrate-icons.mjs          rewrite files
//   node scripts/migrate-icons.mjs --check  list names with no Senova icon, change nothing
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"

const root = new URL("..", import.meta.url).pathname
const ours = new Set([...readFileSync(join(root, "src/components/icons.tsx"), "utf8").matchAll(/^export const ([A-Za-z0-9]+) =/gm)].map((m) => m[1]))
const ALIAS = {
  CircleAlert: "AlertCircle", TriangleAlert: "AlertTriangle", House: "Home", ChartBar: "BarChart3", ChartColumn: "ChartColumn", ChartLine: "LineChart",
  ChartPie: "PieChart", Loader2: "LoaderCircle", Clock3: "Clock", Clock4: "Clock", Cog: "Settings", UploadCloud: "CloudUpload", DownloadCloud: "CloudDownload",
  FileCode2: "FileCode", FileLock2: "FileLock", Captions: "Subtitles", Dices: "Dice", Gamepad2: "Gamepad", BriefcaseBusiness: "Briefcase",
  Beaker: "Flask", FlaskConical: "Flask", IceCreamCone: "IceCream", Paintbrush: "Brush", PenLine: "Pencil", TreePine: "Tree", TrainFront: "Train",
  Flower2: "Flower", GitCommitHorizontal: "GitCommit", ScrollText: "Scroll", Edit: "Pencil", Edit2: "Pencil", SquarePen: "Pencil", PencilLine: "Pencil",
  CheckCircle: "CheckCircle2", CircleCheckBig: "CheckCircle2", XCircle: "CircleX", HelpCircle: "CircleHelp", MoreVertical: "EllipsisVertical",
  MoreHorizontalIcon: "MoreHorizontal", Ellipsis: "MoreHorizontal", Trash: "Trash2", Settings2: "Settings2", Grid: "LayoutGrid", Grid3x3: "Grid3x3",
  LayoutPanelLeft: "PanelLeft", Sidebar: "PanelLeft", PanelLeftClose: "PanelLeft", PanelLeftOpen: "PanelLeft", Filter: "Filter", ListFilter: "ListFilter",
  SlidersHorizontal: "SlidersHorizontal", CircleUser: "UserCircle", UserRound: "UserRound", MessageSquareText: "MessageSquare", Mails: "Mails",
  ArrowUpRightFromSquare: "ExternalLink", SquareArrowOutUpRight: "ExternalLink", Unlock: "LockOpen", CircleStop: "CircleStop", StopCircle: "CircleStop",
  PlayCircle: "PlayCircle", CirclePlay: "PlayCircle", PauseCircle: "PauseCircle", CirclePause: "PauseCircle", PlusCircle: "PlusCircle", CirclePlus: "PlusCircle",
  MinusCircle: "MinusCircle", CircleMinus: "MinusCircle", BarChart: "BarChart", BarChart2: "BarChart2", BarChart4: "BarChart3", AreaChart: "AreaChart",
  ChartArea: "AreaChart", ChartNoAxesColumn: "BarChart", TrendingUpIcon: "TrendingUp", Building: "Building", Laptop2: "Laptop", MonitorSmartphone: "MonitorSmartphone",
  Volume: "Volume", VolumeX: "VolumeX", Wand: "WandSparkles", WandSparkles: "WandSparkles", Stars: "Stars", Sparkle: "Sparkle", ImageIcon: "Image",
  Images: "Images", Loader: "Loader", LoaderCircle: "LoaderCircle", RotateCw: "RotateCw", RotateCcw: "RotateCcw", RefreshCcw: "RefreshCcw",
  ArrowDownUp: "ArrowUpDown", ArrowUpDown: "ArrowUpDown", MoveRight: "ArrowRight", MoveLeft: "ArrowLeft", ChevronsDown: "ChevronsDown", ChevronsUp: "ChevronsUp",
  Calendar1: "Calendar", CalendarIcon: "Calendar", Timer: "Timer", AlarmClock: "AlarmClock", Hourglass: "Hourglass", Banknote: "Banknote", Receipt: "Receipt",
  Wallet: "Wallet", WalletCards: "Wallet", PiggyBank: "PiggyBank", Landmark: "Landmark", Handshake: "Handshake", Award: "Award", Trophy: "Trophy",
  Medal: "Medal", Crown: "Crown", Gem: "Gem", Gift: "Gift", Rocket: "Rocket", Plane: "Plane", Car: "Car", Truck: "Truck", MapPin: "MapPin", Map: "Map",
  Navigation: "Navigation", Route: "Route", Earth: "Earth", Shield: "Shield", ShieldAlert: "ShieldAlert", KeyRound: "KeyRound", Key: "Key", Lock: "Lock",
  Eye: "Eye", EyeOff: "EyeOff", Bug: "Bug", Code: "Code", Code2: "Code2", CodeXml: "CodeXml", Terminal: "Terminal", SquareTerminal: "TerminalSquare",
  TerminalSquare: "TerminalSquare", Package: "Package", PackageOpen: "PackageOpen", PackageCheck: "PackageCheck", Boxes: "Blocks", Blocks: "Blocks",
  Component: "Component", Layers3: "Layers3", Kanban: "Kanban", KanbanSquare: "KanbanSquare", SquareKanban: "KanbanSquare", Table: "Table", Table2: "Table2",
  Sheet: "Sheet", GanttChart: "GanttChart", ChartGantt: "GanttChart", Funnel: "Funnel", Percent: "Percent", Hash: "Hash", Calculator: "Calculator",
  Sigma: "Sigma", Smile: "Smile", Frown: "Frown", Meh: "Meh", Laugh: "Laugh", Flag: "Flag", Lightbulb: "Lightbulb", Coffee: "Coffee", Cake: "Cake",
  CloudSun: "CloudSun", CloudRain: "CloudRain", Snowflake: "Snowflake", Umbrella: "Umbrella", Thermometer: "Thermometer", Wind: "Wind", Leaf: "Leaf",
  Sprout: "Sprout", Trees: "Trees", Waves: "Waves", PawPrint: "PawPrint", HeartPulse: "HeartPulse", Stethoscope: "Stethoscope", Pill: "Pill",
  Brain: "Brain", BrainCircuit: "BrainCircuit", Dumbbell: "Dumbbell", Accessibility: "Accessibility", Baby: "Baby", Atom: "Atom", Orbit: "Orbit",
  PhoneOff: "PhoneMissed", BedDouble: "Bed", Refrigerator: "Fridge", AlertOctagon: "OctagonAlert", MonitorUp: "ScreenShare", ServerCrash: "ServerCog",
  CheckSquare: "SquareCheck", ArrowDownAZ: "SortAsc", PersonStanding: "Accessibility", BatteryWarning: "BatteryLow", CalendarCheck2: "CalendarCheck", Bolt: "Zap",
  UserCircle2: "UserCircle", FileBarChart: "FileSpreadsheet",
  PenSquare: "Edit3", SignalHigh: "Signal", SignalLow: "Signal", SignalMedium: "Signal", SignalZero: "Signal",
  Infinity: "Infinity", Ruler: "Ruler", PenTool: "PenTool", Brush: "Brush", Pipette: "Pipette", Magnet: "Magnet", Hammer: "Hammer", Wrench: "Wrench",
}
const files = []
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (f !== "node_modules" && f !== "dist") walk(p) } else if (/\.tsx?$/.test(f)) files.push(p) } }
walk(join(root, "src")); walk(join(root, "site/src"))
const check = process.argv.includes("--check")
const missing = new Map()
let changed = 0
const resolve = (name) => {
  if (ours.has(name)) return name
  const base = name.replace(/Icon$/, "")
  if (ours.has(base)) return base
  if (ALIAS[name] && ours.has(ALIAS[name])) return ALIAS[name]
  if (ALIAS[base] && ours.has(ALIAS[base])) return ALIAS[base]
  return null
}
for (const file of files) {
  const code = readFileSync(file, "utf8")
  if (!code.includes('"lucide-react"')) continue
  const next = code.replace(/import\s*(type\s*)?\{([^}]+)\}\s*from\s*"lucide-react"/g, (_m, typeOnly, specs) => {
    const out = []
    for (const raw of specs.split(",").map((s) => s.trim()).filter(Boolean)) {
      const isType = /^type\s+/.test(raw) || Boolean(typeOnly)
      const spec = raw.replace(/^type\s+/, "")
      const [name, local = name] = spec.split(/\s+as\s+/).map((s) => s.trim())
      if (name === "LucideIcon") { out.push(`type Icon as ${local}`); continue }
      if (name === "LucideProps") { out.push(`type IconProps as ${local}`); continue }
      const target = resolve(name)
      if (!target) { missing.set(name, [...(missing.get(name) ?? []), file.replace(root, "")]); out.push(spec); continue }
      out.push(`${isType ? "type " : ""}${target === local ? target : `${target} as ${local}`}`)
    }
    return `import { ${out.join(", ")} } from "@/components/ui/icons"`
  })
  if (next !== code) { changed++; if (!check) writeFileSync(file, next) }
}
for (const [n, f] of missing) console.log(`missing ${n}  (${f.length} files, e.g. ${f[0]})`)
console.log(`${check ? "would change" : "changed"} ${changed} files; ${missing.size} names without a Senova icon`)
process.exit(missing.size && check ? 1 : 0)
