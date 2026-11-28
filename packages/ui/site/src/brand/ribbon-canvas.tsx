// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
// Ported from the Senova Systems site (src/site/visuals/ribbon-canvas.tsx).

import * as React from "react"

import { toLinear, useCssColors, type RGB, hex, luminance } from "@site/brand/gl/colors"
import { NOISE, PRECISION, STANDARD_UNIFORMS, TO_SRGB } from "@site/brand/gl/glsl"
import { createQuadScene, createRenderer, type Renderer } from "@site/brand/gl/webgl"

// The hero's signature: two slow, glossy ribbons in the logo's colours (navy →
// cobalt → electric blue → violet, with an ice highlight along the fold),
// drawn over the page colour so the result is low contrast. Built on the
// catalog's 3D chapter toolkit (the liquid-gradient shader's domain-warped
// noise + its renderer, which handles DPR caps, pausing off-screen or in a
// hidden tab, context loss and fading in after the first real frame).
//
// Loaded with next/dynamic (ssr: false) by HeroBackdrop, never on the server.

const FRAGMENT = `${PRECISION}${STANDARD_UNIFORMS}
uniform vec3 u_bg;
uniform vec3 u_navy;
uniform vec3 u_cobalt;
uniform vec3 u_blue;
uniform vec3 u_violet;
uniform vec3 u_ice;
uniform float u_strength;
uniform float u_grain;
#define FBM_OCTAVES 3
${NOISE}${TO_SRGB}

// A wavy band: returns its coverage (soft-edged, like a ribbon seen side on)
// and, in "across", where the pixel sits across it (-1 bottom edge, 1 top).
float band(vec2 p, float phase, float t, float width, out float across) {
  float wobble = fbm(vec2(p.x * 0.9 + t * 0.6, phase));
  float centre = 0.16 * sin(p.x * 1.7 + t + phase) + 0.12 * wobble;
  across = (p.y - centre) / width;
  return 1.0 - smoothstep(0.5, 1.0, abs(across));
}

void main() {
  float s = min(u_resolution.x, u_resolution.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / s;
  float t = u_time * 0.35;

  // Rise from lower left to upper right, like the logo's stroke, and warp gently.
  vec2 q = vec2(p.x, p.y - p.x * 0.42);
  q += 0.08 * vec2(fbm(q * 1.2 + vec2(t * 0.25, 0.0)), fbm(q * 1.2 - vec2(0.0, t * 0.2) + 4.0));

  // 0 on the left, 1 on the right: the colour drifts navy/blue -> violet along the ribbon.
  float h = smoothstep(-1.0, 1.0, p.x + 0.3 * fbm(q * 0.7 + 2.0));

  // Main ribbon, shaded across its width so it reads as a curved, glossy surface.
  float a1;
  float b1 = band(q, 0.0, t, 0.15, a1);
  vec3 rib = mix(u_cobalt, u_blue, smoothstep(-1.0, 0.1, a1));
  rib = mix(rib, u_violet, smoothstep(-0.2, 1.0, a1) * (0.3 + 0.7 * h));
  rib = mix(rib, u_navy, smoothstep(0.55, 1.0, -a1) * 0.6);
  float sheen = exp(-pow((a1 + 0.28) * 5.0, 2.0));
  rib = mix(rib, u_ice, sheen * 0.8);
  float glow1 = exp(-a1 * a1 * 0.12);

  // A thinner companion ribbon below it.
  float a2;
  float b2 = band(q + vec2(0.0, 0.3), 2.4, t * 0.8, 0.07, a2);
  vec3 rib2 = mix(u_blue, u_violet, h);
  rib2 = mix(rib2, u_ice, exp(-pow((a2 + 0.2) * 4.0, 2.0)) * 0.6);

  vec3 col = u_bg;
  col = mix(col, mix(u_blue, u_violet, h), glow1 * 0.16);
  col = mix(col, rib2, b2 * 0.75);
  col = mix(col, rib, b1);

  // Keep the middle calm where the headline sits.
  float calm = smoothstep(0.1, 0.75, length(p * vec2(0.6, 1.3)));
  col = mix(u_bg, col, u_strength * mix(0.22, 1.0, calm));

  vec3 outColor = toSrgb(col);
  outColor += (hash21(gl_FragCoord.xy * 0.0137 + fract(u_time * 0.1)) - 0.5) * u_grain;
  gl_FragColor = vec4(outColor, 1.0);
}
`

const scene = createQuadScene(FRAGMENT)

const TOKENS = ["--site-bg", "--brand-navy", "--brand-cobalt", "--brand-blue", "--brand-violet", "--brand-ice"] as const
const FALLBACKS: readonly RGB[] = ["#fcfcfa", "#1a0b10", "#d0142a", "#ff4558", "#ff97a8", "#ffc2cc"].map(hex)

export default function RibbonCanvas({ animate }: { animate: boolean }) {
  const hostRef = React.useRef<HTMLDivElement>(null)
  const rendererRef = React.useRef<Renderer | null>(null)
  const colors = useCssColors(TOKENS, FALLBACKS)
  const dark = luminance(colors[0]) < 0.35

  // Uniform values live in a ref so theme changes never rebuild the GL scene.
  const uniformsRef = React.useRef({ linear: colors.map(toLinear), dark })
  React.useEffect(() => {
    uniformsRef.current = { linear: colors.map(toLinear), dark }
    rendererRef.current?.invalidate()
  }, [colors, dark])

  React.useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const renderer = createRenderer(host, {
      scene,
      apply: (set) => {
        const { linear, dark: isDark } = uniformsRef.current
        set("u_bg", linear[0])
        set("u_navy", linear[1])
        set("u_cobalt", linear[2])
        set("u_blue", linear[3])
        set("u_violet", linear[4])
        set("u_ice", linear[5])
        set("u_strength", isDark ? 0.68 : 0.85)
        set("u_grain", isDark ? 0.03 : 0.022)
      },
      animate: false,
      startTime: 8,
      // Soft ribbons don't need full resolution; this keeps the fill cost low.
      dprCap: 1,
      maxPixels: 900_000,
    })
    rendererRef.current = renderer
    return () => {
      renderer.destroy()
      rendererRef.current = null
    }
  }, [])

  React.useEffect(() => {
    rendererRef.current?.setAnimate(animate)
  }, [animate])

  return <div ref={hostRef} aria-hidden="true" className="absolute inset-0" />
}
