var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

export interface RibbonBackdropProps extends React.ComponentProps<"div"> {
  /**
   * Ribbon colours, darkest to lightest: shadow, body, bright, highlight. Any CSS colour or token var.
   * Default the theme brand gradient (\`--brand-from\`, \`--primary\`, \`--brand-to\`, and a pale mix for the sheen).
   */
  colors?: [string, string, string, string]
  /** Colour behind the ribbons. Default \`var(--background)\`. */
  background?: string
  /** Animation speed multiplier; 0 freezes it. Default 1. */
  speed?: number
  /** How strongly the ribbons show over the background, 0-1. Default 0.85 (0.7 in dark mode). */
  intensity?: number
  /** Keep the centre calmer so a headline on top stays readable. Default true. */
  calmCenter?: boolean
  /** Fade the backdrop into the background toward the bottom. Default true. */
  fade?: boolean
  /** Class for the content wrapper. */
  contentClassName?: string
}

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"

const FRAGMENT = \`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_bg, u_deep, u_body, u_bright, u_hi;
uniform float u_strength, u_calm, u_grain;
float hash21(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec2 hash22(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453)*2.-1.;}
float gnoise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(dot(hash22(i),f),dot(hash22(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(hash22(i+vec2(0,1)),f-vec2(0,1)),dot(hash22(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<3;i++){v+=a*gnoise(p);p=r*p+vec2(1.7,9.2);a*=.5;}return v;}
float band(vec2 p,float ph,float t,float w,out float across){
  float c=.16*sin(p.x*1.7+t+ph)+.12*fbm(vec2(p.x*.9+t*.6,ph));
  across=(p.y-c)/w;return 1.-smoothstep(.5,1.,abs(across));}
void main(){
  float s=min(u_res.x,u_res.y);
  vec2 p=(gl_FragCoord.xy-.5*u_res)/s;
  float t=u_time*.35;
  vec2 q=vec2(p.x,p.y-p.x*.42);
  q+=.08*vec2(fbm(q*1.2+vec2(t*.25,0.)),fbm(q*1.2-vec2(0.,t*.2)+4.));
  float h=smoothstep(-1.,1.,p.x+.3*fbm(q*.7+2.));
  float a1;float b1=band(q,0.,t,.15,a1);
  vec3 rib=mix(u_body,u_bright,smoothstep(-1.,.1,a1));
  rib=mix(rib,u_bright,smoothstep(-.2,1.,a1)*(.3+.7*h));
  rib=mix(rib,u_deep,smoothstep(.55,1.,-a1)*.6);
  rib=mix(rib,u_hi,exp(-pow((a1+.28)*5.,2.))*.8);
  float a2;float b2=band(q+vec2(0.,.3),2.4,t*.8,.07,a2);
  vec3 rib2=mix(u_body,u_bright,h);
  rib2=mix(rib2,u_hi,exp(-pow((a2+.2)*4.,2.))*.6);
  vec3 col=u_bg;
  col=mix(col,mix(u_body,u_bright,h),exp(-a1*a1*.12)*.16);
  col=mix(col,rib2,b2*.75);
  col=mix(col,rib,b1);
  float calm=mix(1.,smoothstep(.1,.75,length(p*vec2(.6,1.3))),u_calm);
  col=mix(u_bg,col,u_strength*mix(.22,1.,calm));
  col=pow(max(col,vec3(0.)),vec3(1./2.2));
  col+=(hash21(gl_FragCoord.xy*.0137+fract(u_time*.1))-.5)*u_grain;
  gl_FragColor=vec4(col,1.);
}\`

type RGB = [number, number, number]

/** Resolves any CSS colour (oklch, color-mix, var) to linear sRGB by painting one pixel. */
function resolveColors(host: HTMLElement, values: string[]): RGB[] {
  const probe = document.createElement("span")
  probe.style.display = "none"
  host.appendChild(probe)
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 1
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  const out = values.map((value): RGB => {
    probe.style.color = ""
    probe.style.color = value
    const css = getComputedStyle(probe).color
    if (!ctx) return [0.5, 0.5, 0.5]
    ctx.clearRect(0, 0, 1, 1)
    ctx.fillStyle = css
    ctx.fillRect(0, 0, 1, 1)
    const d = ctx.getImageData(0, 0, 1, 1).data
    const lin = (v: number) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
    return [lin(d[0]!), lin(d[1]!), lin(d[2]!)]
  })
  probe.remove()
  return out
}

const DEFAULT_COLORS: [string, string, string, string] = [
  "var(--brand-from)",
  "var(--primary)",
  "var(--brand-to)",
  "color-mix(in oklch, var(--brand-to) 35%, var(--background))",
]

/**
 * A soft, glossy silk-ribbon backdrop drawn with a small WebGL shader in the theme's brand colours, drifting slowly.
 * Owns its background; put hero content in children. A CSS gradient paints first and stays when WebGL is missing;
 * reduced motion gets one still frame. Pauses off-screen and in hidden tabs.
 */
export function RibbonBackdrop({
  colors = DEFAULT_COLORS, background = "var(--background)", speed = 1, intensity, calmCenter = true, fade = true,
  className, contentClassName, children, style, ...props
}: RibbonBackdropProps) {
  const hostRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = React.useState(false)
  const key = [...colors, background].join("|")

  React.useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas) return
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: false })
    if (!gl) return
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      return sh
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAGMENT))
    gl.bindAttribLocation(prog, 0, "p")
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    const loc = (n: string) => gl.getUniformLocation(prog, n)
    const U = {
      res: loc("u_res"), time: loc("u_time"), bg: loc("u_bg"), deep: loc("u_deep"), body: loc("u_body"),
      bright: loc("u_bright"), hi: loc("u_hi"), strength: loc("u_strength"), calm: loc("u_calm"), grain: loc("u_grain"),
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let palette: RGB[] = []
    let dark = false
    const readColors = () => {
      palette = resolveColors(host, [background, ...colors])
      const bg = palette[0]!
      dark = 0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2] < 0.1
    }
    readColors()

    let frame = 0, visible = true, last = 0, time = 8, lost = false, drawn = false
    const resize = () => {
      const r = host.getBoundingClientRect()
      // Soft ribbons don't need full resolution: cap DPR at 1 and the pixel count.
      const scale = Math.min(1, Math.sqrt(900_000 / Math.max(1, r.width * r.height)))
      canvas.width = Math.max(1, Math.round(r.width * scale))
      canvas.height = Math.max(1, Math.round(r.height * scale))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    const render = () => {
      if (lost) return
      gl.uniform2f(U.res, canvas.width, canvas.height)
      gl.uniform1f(U.time, time)
      const [bg, deep, body, bright, hi] = palette
      gl.uniform3fv(U.bg, bg!); gl.uniform3fv(U.deep, deep!); gl.uniform3fv(U.body, body!)
      gl.uniform3fv(U.bright, bright!); gl.uniform3fv(U.hi, hi!)
      gl.uniform1f(U.strength, intensity ?? (dark ? 0.7 : 0.85))
      gl.uniform1f(U.calm, calmCenter ? 1 : 0)
      gl.uniform1f(U.grain, dark ? 0.03 : 0.022)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (!drawn) { drawn = true; setReady(true) }
    }
    const animating = () => speed > 0 && !reduce.matches && visible && !document.hidden
    const loop = (now: number) => {
      frame = 0
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
      last = now
      time += dt * speed
      render()
      if (animating()) frame = requestAnimationFrame(loop)
    }
    const restart = () => {
      cancelAnimationFrame(frame)
      frame = 0
      last = 0
      if (animating()) frame = requestAnimationFrame(loop)
      else render()
    }

    resize()
    restart()
    const ro = new ResizeObserver(() => { resize(); if (!frame) render() })
    ro.observe(host)
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; restart() })
    io.observe(host)
    const onVis = () => restart()
    document.addEventListener("visibilitychange", onVis)
    reduce.addEventListener("change", onVis)
    const mo = new MutationObserver(() => { readColors(); if (!frame) render() })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
    const onLost = (e: Event) => { e.preventDefault(); lost = true; setReady(false) }
    canvas.addEventListener("webglcontextlost", onLost)

    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      document.removeEventListener("visibilitychange", onVis)
      reduce.removeEventListener("change", onVis)
      canvas.removeEventListener("webglcontextlost", onLost)
      gl.deleteProgram(prog)
      gl.deleteBuffer(buf)
      setReady(false)
    }
    // \`key\` covers the colour array identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, speed, intensity, calmCenter])

  const [c0, c1, c2] = colors
  const glow = (c: string, pct: number) => \`color-mix(in oklch, \${c} \${pct}%, transparent)\`
  const fallback = [
    \`radial-gradient(55% 45% at 78% 22%, \${glow(c2, 28)}, transparent 70%)\`,
    \`radial-gradient(60% 50% at 18% 62%, \${glow(c1, 26)}, transparent 72%)\`,
    \`radial-gradient(40% 30% at 55% 85%, \${glow(c0, 22)}, transparent 70%)\`,
    background,
  ].join(", ")
  const mask = fade ? "linear-gradient(to bottom, black 0%, black 55%, transparent 100%)" : undefined

  return (
    <div ref={hostRef} data-slot="ribbon-backdrop" className={cn("relative isolate overflow-hidden", className)} style={{ background, ...style }} {...props}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10" style={{ maskImage: mask, WebkitMaskImage: mask }}>
        <div className="absolute inset-0" style={{ background: fallback }} />
        <canvas
          ref={canvasRef}
          className={cn("absolute inset-0 size-full transition-opacity duration-1000 ease-out", ready ? "opacity-100" : "opacity-0")}
        />
      </div>
      <div className={cn("relative", contentClassName)}>{children}</div>
    </div>
  )
}
`;export{e as default};