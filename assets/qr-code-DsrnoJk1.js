var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ */
/* Encoder: byte mode, Reed–Solomon, masking, versions 1–40            */
/* (ISO/IEC 18004; table layout follows the public-domain approach     */
/* popularised by Project Nayuki, re-implemented here)                 */
/* ------------------------------------------------------------------ */

/** Error correction level: L ≈ 7 %, M ≈ 15 %, Q ≈ 25 %, H ≈ 30 % of the code can be damaged or covered. */
export type QrErrorLevel = "L" | "M" | "Q" | "H"

const LEVEL_INDEX: Record<QrErrorLevel, number> = { L: 0, M: 1, Q: 2, H: 3 }
const LEVEL_FORMAT_BITS: Record<QrErrorLevel, number> = { L: 1, M: 0, Q: 3, H: 2 }

// Index 0 is unused so the arrays can be read by version number.
const ECC_PER_BLOCK = [
  [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
]
const ECC_BLOCKS = [
  [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
]

/** Modules available for data + ECC in a version (everything except function patterns). */
function rawDataModules(ver: number) {
  let n = (16 * ver + 128) * ver + 64
  if (ver >= 2) {
    const a = Math.floor(ver / 7) + 2
    n -= (25 * a - 10) * a - 55
    if (ver >= 7) n -= 36
  }
  return n
}

function dataCodewords(ver: number, level: QrErrorLevel) {
  const l = LEVEL_INDEX[level]
  return Math.floor(rawDataModules(ver) / 8) - ECC_PER_BLOCK[l]![ver]! * ECC_BLOCKS[l]![ver]!
}

/** Byte capacity (byte mode) of a version at a level. */
export function qrByteCapacity(version: number, level: QrErrorLevel) {
  const header = 4 + (version < 10 ? 8 : 16)
  return Math.floor((dataCodewords(version, level) * 8 - header) / 8)
}

function alignmentPositions(ver: number) {
  if (ver === 1) return []
  const count = Math.floor(ver / 7) + 2
  const size = ver * 4 + 17
  const step = Math.floor((ver * 8 + count * 3 + 5) / (count * 4 - 4)) * 2
  const out = [6]
  for (let pos = size - 7; out.length < count; pos -= step) out.splice(1, 0, pos)
  return out
}

// GF(256) with the QR polynomial x^8 + x^4 + x^3 + x^2 + 1.
function gfMul(x: number, y: number) {
  let z = 0
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d)
    z ^= ((y >>> i) & 1) * x
  }
  return z & 0xff
}

function rsDivisor(degree: number) {
  const out = new Array<number>(degree).fill(0)
  out[degree - 1] = 1
  let root = 1
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      out[j] = gfMul(out[j]!, root)
      if (j + 1 < degree) out[j] ^= out[j + 1]!
    }
    root = gfMul(root, 0x02)
  }
  return out
}

function rsRemainder(data: number[], divisor: number[]) {
  const out = divisor.map(() => 0)
  for (const b of data) {
    const factor = b ^ out.shift()!
    out.push(0)
    divisor.forEach((c, i) => (out[i] ^= gfMul(c, factor)))
  }
  return out
}

const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
]

export interface QrMatrix {
  version: number
  level: QrErrorLevel
  mask: number
  /** Modules per side (version × 4 + 17). */
  size: number
  /** modules[y][x], true = dark. */
  modules: boolean[][]
  /** Finder, timing, alignment and format areas (not data). */
  isFunction: boolean[][]
}

export interface QrEncodeOptions {
  level?: QrErrorLevel
  minVersion?: number
  maxVersion?: number
  /** Force a mask pattern 0–7. By default the lowest-penalty mask is chosen. */
  mask?: number
}

/**
 * Encode text (UTF-8, byte mode) into a QR matrix. Picks the smallest version that fits, adds Reed–Solomon
 * error correction and chooses the mask with the lowest penalty score. Throws if the text is too long.
 */
export function encodeQr(text: string, { level = "M", minVersion = 1, maxVersion = 40, mask: forcedMask }: QrEncodeOptions = {}): QrMatrix {
  const bytes = Array.from(new TextEncoder().encode(text))
  let version = minVersion
  for (; ; version++) {
    if (version > maxVersion) throw new RangeError(\`QR: \${bytes.length} bytes do not fit in version \${maxVersion} at level \${level}\`)
    if (bytes.length <= qrByteCapacity(version, level)) break
  }

  // Bit stream: mode 0100 (byte), character count, data, terminator, padding.
  const bits: number[] = []
  const put = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1)
  }
  put(0b0100, 4)
  put(bytes.length, version < 10 ? 8 : 16)
  bytes.forEach((b) => put(b, 8))
  const capacityBits = dataCodewords(version, level) * 8
  put(0, Math.min(4, capacityBits - bits.length))
  put(0, (8 - (bits.length % 8)) % 8)
  for (let pad = 0xec; bits.length < capacityBits; pad ^= 0xec ^ 0x11) put(pad, 8)
  const data: number[] = []
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0))

  // Split into blocks, add ECC, interleave.
  const l = LEVEL_INDEX[level]
  const numBlocks = ECC_BLOCKS[l]![version]!
  const eccLen = ECC_PER_BLOCK[l]![version]!
  const rawCodewords = Math.floor(rawDataModules(version) / 8)
  const numShort = numBlocks - (rawCodewords % numBlocks)
  const shortLen = Math.floor(rawCodewords / numBlocks)
  const divisor = rsDivisor(eccLen)
  const blocks: number[][] = []
  for (let i = 0, k = 0; i < numBlocks; i++) {
    const dat = data.slice(k, k + shortLen - eccLen + (i < numShort ? 0 : 1))
    k += dat.length
    const ecc = rsRemainder(dat, divisor)
    if (i < numShort) dat.push(0) // placeholder so every block has equal length
    blocks.push([...dat, ...ecc])
  }
  const codewords: number[] = []
  for (let i = 0; i < blocks[0]!.length; i++) {
    blocks.forEach((blk, j) => {
      if (i !== shortLen - eccLen || j >= numShort) codewords.push(blk[i]!)
    })
  }

  // Function patterns.
  const size = version * 4 + 17
  const modules = Array.from({ length: size }, () => new Array<boolean>(size).fill(false))
  const isFunction = Array.from({ length: size }, () => new Array<boolean>(size).fill(false))
  const setF = (x: number, y: number, dark: boolean) => {
    modules[y]![x] = dark
    isFunction[y]![x] = true
  }
  for (let i = 0; i < size; i++) {
    setF(6, i, i % 2 === 0)
    setF(i, 6, i % 2 === 0)
  }
  const finder = (cx: number, cy: number) => {
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy))
        const x = cx + dx
        const y = cy + dy
        if (x >= 0 && x < size && y >= 0 && y < size) setF(x, y, d !== 2 && d !== 4)
      }
  }
  finder(3, 3)
  finder(size - 4, 3)
  finder(3, size - 4)
  const align = alignmentPositions(version)
  align.forEach((ax, i) =>
    align.forEach((ay, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === align.length - 1) || (i === align.length - 1 && j === 0)) return
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setF(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
    }),
  )
  const drawFormat = (m: number) => {
    const d = (LEVEL_FORMAT_BITS[level] << 3) | m
    let rem = d
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
    const fb = ((d << 10) | rem) ^ 0x5412
    const bit = (i: number) => ((fb >>> i) & 1) === 1
    for (let i = 0; i <= 5; i++) setF(8, i, bit(i))
    setF(8, 7, bit(6))
    setF(8, 8, bit(7))
    setF(7, 8, bit(8))
    for (let i = 9; i < 15; i++) setF(14 - i, 8, bit(i))
    for (let i = 0; i < 8; i++) setF(size - 1 - i, 8, bit(i))
    for (let i = 8; i < 15; i++) setF(8, size - 15 + i, bit(i))
    setF(8, size - 8, true)
  }
  drawFormat(0) // reserve the area
  if (version >= 7) {
    let rem = version
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
    const vb = (version << 12) | rem
    for (let i = 0; i < 18; i++) {
      const dark = ((vb >>> i) & 1) === 1
      const a = size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      setF(a, b, dark)
      setF(b, a, dark)
    }
  }

  // Data, zig-zagging up and down two-module columns from the right.
  let bi = 0
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vert = 0; vert < size; vert++)
      for (let j = 0; j < 2; j++) {
        const x = right - j
        const up = ((right + 1) & 2) === 0
        const y = up ? size - 1 - vert : vert
        if (!isFunction[y]![x] && bi < codewords.length * 8) {
          modules[y]![x] = ((codewords[bi >>> 3]! >>> (7 - (bi & 7))) & 1) === 1
          bi++
        }
      }
  }

  const applyMask = (m: number) => {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!isFunction[y]![x] && MASKS[m]!(x, y)) modules[y]![x] = !modules[y]![x]
  }
  let mask = forcedMask ?? -1
  if (mask < 0) {
    let best = Infinity
    for (let m = 0; m < 8; m++) {
      applyMask(m)
      drawFormat(m)
      const p = penalty(modules)
      if (p < best) {
        best = p
        mask = m
      }
      applyMask(m) // undo (XOR)
    }
  }
  applyMask(mask)
  drawFormat(mask)
  return { version, level, mask, size, modules, isFunction }
}

/** ISO 18004 mask penalty: runs, 2×2 blocks, finder-like patterns and dark balance. */
function penalty(m: boolean[][]) {
  const n = m.length
  let score = 0
  const line = (get: (i: number) => boolean) => {
    let run = 1
    for (let i = 1; i <= n; i++) {
      if (i < n && get(i) === get(i - 1)) run++
      else {
        if (run >= 5) score += 3 + run - 5
        run = 1
      }
    }
    for (let i = 0; i + 11 <= n; i++) {
      const s = Array.from({ length: 11 }, (_, k) => (get(i + k) ? 1 : 0)).join("")
      if (s === "10111010000" || s === "00001011101") score += 40
    }
  }
  for (let y = 0; y < n; y++) line((i) => m[y]![i]!)
  for (let x = 0; x < n; x++) line((i) => m[i]![x]!)
  let dark = 0
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (m[y]![x]) dark++
      if (x < n - 1 && y < n - 1) {
        const c = m[y]![x]
        if (c === m[y]![x + 1] && c === m[y + 1]![x] && c === m[y + 1]![x + 1]) score += 3
      }
    }
  score += Math.floor(Math.abs((dark * 100) / (n * n) - 50) / 5) * 10
  return score
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

export type QrModuleStyle = "square" | "rounded" | "dots"

function modulePath(m: boolean[][], skip: (x: number, y: number) => boolean, style: QrModuleStyle, o: number) {
  const n = m.length
  const dark = (x: number, y: number) => x >= 0 && y >= 0 && x < n && y < n && m[y]![x]! && !skip(x, y)
  let d = ""
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (!dark(x, y)) continue
      const X = x + o
      const Y = y + o
      if (style === "square") {
        d += \`M\${X} \${Y}h1v1h-1z\`
      } else if (style === "dots") {
        d += \`M\${X + 0.5} \${Y + 0.08}a0.42 0.42 0 1 1 0 0.84a0.42 0.42 0 1 1 0-0.84z\`
      } else {
        // Round a corner only where both neighbours on that corner are light: shapes flow like ink.
        const t = dark(x, y - 1), b = dark(x, y + 1), l = dark(x - 1, y), r = dark(x + 1, y)
        const R = 0.5
        const tl = !t && !l ? R : 0, tr = !t && !r ? R : 0, br = !b && !r ? R : 0, bl = !b && !l ? R : 0
        d += \`M\${X + tl} \${Y}H\${X + 1 - tr}\`
        if (tr) d += \`A\${R} \${R} 0 0 1 \${X + 1} \${Y + tr}\`
        d += \`V\${Y + 1 - br}\`
        if (br) d += \`A\${R} \${R} 0 0 1 \${X + 1 - br} \${Y + 1}\`
        d += \`H\${X + bl}\`
        if (bl) d += \`A\${R} \${R} 0 0 1 \${X} \${Y + 1 - bl}\`
        d += \`V\${Y + tl}\`
        if (tl) d += \`A\${R} \${R} 0 0 1 \${X + tl} \${Y}\`
        d += "z"
      }
    }
  return d
}

export interface QrCodeProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The text or URL to encode (UTF-8). */
  value: string
  /** Error correction. Use "H" (or "Q") when a logo covers the centre. Default "M". */
  level?: QrErrorLevel
  /** Rendered width and height in px. Default 192. */
  size?: number
  /** Quiet zone in modules. The spec asks for 4; 2 is fine on a plain background. */
  margin?: number
  /** Module shape. Finder "eyes" follow the style. */
  moduleStyle?: QrModuleStyle
  /** "contrast" (default) always prints dark on white for reliable scanning; "theme" follows foreground/background tokens. */
  tone?: "contrast" | "theme"
  /** Centre content (an icon or logo). Modules behind it are cleared; pair with level "H". */
  logo?: React.ReactNode
  /** Logo box as a fraction of the code width. Default 0.22, max 0.3. */
  logoSize?: number
  /** Accessible name. Defaults to "QR code: <value>". */
  label?: string
}

/**
 * A QR code generated entirely in TypeScript (byte mode, Reed–Solomon ECC, auto version and mask) and rendered as crisp SVG.
 * Set \`value\`; use \`level="H"\` with a centre \`logo\`; \`moduleStyle\` picks square, rounded or dot modules.
 */
export function QrCode({ value, level = "M", size = 192, margin = 4, moduleStyle = "square", tone = "contrast", logo, logoSize = 0.22, label, className, style, ...props }: QrCodeProps) {
  const qr = React.useMemo(() => {
    try {
      return encodeQr(value, { level })
    } catch {
      return null
    }
  }, [value, level])
  const id = React.useId()
  if (!qr) {
    return (
      <div role="img" aria-label="Text too long for a QR code" {...props} style={{ width: size, height: size, ...style }} className={cn("flex items-center justify-center rounded-xl border border-dashed p-4 text-center text-xs text-muted-foreground", className)}>
        Too long to encode
      </div>
    )
  }
  const n = qr.size
  const total = n + margin * 2
  const ls = Math.min(0.3, Math.max(0.1, logoSize))
  // Logo hole in module units, centred and snapped to whole modules.
  const hole = logo ? Math.ceil(n * ls) | 1 : 0
  const h0 = (n - hole) / 2
  const inEye = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7)
  const skip = (x: number, y: number) => inEye(x, y) || (hole > 0 && x >= h0 - 0.5 && x < h0 + hole && y >= h0 - 0.5 && y < h0 + hole)
  const d = modulePath(qr.modules, skip, moduleStyle, margin)
  const eyes: [number, number][] = [[0, 0], [n - 7, 0], [0, n - 7]]
  const rOuter = moduleStyle === "square" ? 0 : moduleStyle === "dots" ? 2.4 : 1.8
  const rInner = moduleStyle === "square" ? 0 : moduleStyle === "dots" ? 1.5 : 0.9
  return (
    <div
      {...props}
      data-slot="qr-code"
      style={{ width: size, height: size, ...style }}
      className={cn("relative inline-block shrink-0 overflow-hidden rounded-xl", tone === "contrast" ? "bg-white text-black" : "bg-background text-foreground", className)}
    >
      <svg
        role="img"
        aria-label={label ?? \`QR code: \${value}\`}
        viewBox={\`0 0 \${total} \${total}\`}
        width={size}
        height={size}
        shapeRendering={moduleStyle === "square" ? "crispEdges" : "geometricPrecision"}
        className="block"
      >
        <title id={id}>{label ?? value}</title>
        <path d={d} fill="currentColor" />
        {eyes.map(([ex, ey]) => {
          const X = ex + margin
          const Y = ey + margin
          return (
            <g key={\`\${ex}-\${ey}\`} fill="currentColor">
              <path fillRule="evenodd" d={\`\${roundRect(X, Y, 7, 7, rOuter)}\${roundRect(X + 1, Y + 1, 5, 5, Math.max(0, rOuter - 0.8))}\`} />
              <path d={roundRect(X + 2, Y + 2, 3, 3, rInner)} />
            </g>
          )
        })}
      </svg>
      {logo ? (
        <div
          aria-hidden
          className="absolute flex items-center justify-center"
          style={{ left: \`\${((margin + h0) / total) * 100}%\`, top: \`\${((margin + h0) / total) * 100}%\`, width: \`\${(hole / total) * 100}%\`, height: \`\${(hole / total) * 100}%\` }}
        >
          <div className="flex size-[86%] items-center justify-center overflow-hidden rounded-[22%] [&_svg]:size-[62%]">{logo}</div>
        </div>
      ) : null}
    </div>
  )
}

function roundRect(x: number, y: number, w: number, h: number, r: number) {
  if (r <= 0) return \`M\${x} \${y}h\${w}v\${h}h\${-w}z\`
  return \`M\${x + r} \${y}h\${w - 2 * r}a\${r} \${r} 0 0 1 \${r} \${r}v\${h - 2 * r}a\${r} \${r} 0 0 1 \${-r} \${r}h\${-(w - 2 * r)}a\${r} \${r} 0 0 1 \${-r} \${-r}v\${-(h - 2 * r)}a\${r} \${r} 0 0 1 \${r} \${-r}z\`
}
`;export{e as default};