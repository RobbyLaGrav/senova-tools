// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
// GLSL ES 1.00 (WebGL 1) building blocks shared by this chapter's shaders.

/** Fragment precision: highp where the GPU supports it, mediump otherwise. */
export const PRECISION = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`

/** Uniforms set by setStandardUniforms() for every scene. */
export const STANDARD_UNIFORMS = `
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_pointerActive;
`

/**
 * Hashes, 2D gradient noise (about -0.7..0.7) and fbm. Define FBM_OCTAVES
 * before including this to trade detail for speed (default 5).
 */
export const NOISE = `
#ifndef FBM_OCTAVES
#define FBM_OCTAVES 5
#endif
float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

vec2 hash22(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453) * 2.0 - 1.0;
}

float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash22(i), f);
  float b = dot(hash22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  mat2 rotate = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < FBM_OCTAVES; i++) {
    value += amplitude * gnoise(p);
    p = rotate * p + vec2(1.7, 9.2);
    amplitude *= 0.5;
  }
  return value;
}
`

/** Linear light → display sRGB (close enough for art direction). */
export const TO_SRGB = `
vec3 toSrgb(vec3 c) {
  return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
}
`
