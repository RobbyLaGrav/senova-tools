import{$c as e,Ff as t,If as n}from"./index-DyH_lmHh.js";var r=n(t(),1),i;function a(){if(i===void 0){let e=document.createElement(`canvas`);e.width=1,e.height=1,i=e.getContext(`2d`,{willReadFrequently:!0})}return i}function o(e,t){if(typeof document>`u`||!e)return t;let n=a();if(!n)return t;n.fillStyle=`#010203`;let r=n.fillStyle;if(n.fillStyle=e,n.fillStyle===r)return t;n.clearRect(0,0,1,1),n.fillRect(0,0,1,1);let i=n.getImageData(0,0,1,1).data;return[i[0]/255,i[1]/255,i[2]/255]}function s(e){let t=Number.parseInt(e.replace(`#`,``),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]}function c(e){let t=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4;return[t(e[0]),t(e[1]),t(e[2])]}function l(e){let t=new MutationObserver(e),n={attributes:!0,attributeFilter:[`class`,`style`,`data-theme`]};t.observe(document.documentElement,n),t.observe(document.body,n);let r=window.matchMedia(`(prefers-color-scheme: dark)`);return r.addEventListener(`change`,e),()=>{t.disconnect(),r.removeEventListener(`change`,e)}}var u=`\0`;function d(e){let t=(0,r.useSyncExternalStore)(l,()=>{let t=getComputedStyle(document.body);return e.map(e=>t.getPropertyValue(e).trim()).join(u)},()=>``);return(0,r.useMemo)(()=>t?t.split(u):e.map(()=>``),[t,e])}function f(e,t){let n=d(e);return(0,r.useMemo)(()=>n.map((e,n)=>o(e,t[n]??[.5,.5,.5])),[n,t])}s(`#3f6ee8`),s(`#7a55d6`),s(`#ec6a2c`),s(`#f4c928`),s(`#ffffff`),s(`#0a0a0a`);var p=e=>.2126*e[0]+.7152*e[1]+.0722*e[2],m=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`,h=`
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_pointerActive;
`,g=`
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
`,_=`
vec3 toSrgb(vec3 c) {
  return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
}
`;function v(e,t){let n=!0,r=!document.hidden,i=null,a=()=>{let e=n&&r;e!==i&&(i=e,t(e))},o;typeof IntersectionObserver<`u`&&(o=new IntersectionObserver(e=>{for(let t of e)n=t.isIntersecting;a()},{rootMargin:`120px`}),o.observe(e));let s=()=>{r=!document.hidden,a()};return document.addEventListener(`visibilitychange`,s),a(),()=>{o?.disconnect(),document.removeEventListener(`visibilitychange`,s)}}var y=typeof window<`u`&&new URLSearchParams(window.location.search).has(`static`),b=class extends Error{name=`GLSetupError`},x=e=>e.split(`
`).map((e,t)=>`${String(t+1).padStart(3,` `)} | ${e}`).join(`
`);function S(e,t,n){let r=e.createShader(t);if(!r)throw new b(`Could not create a shader (is the context lost?)`);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)&&!e.isContextLost()){let i=e.getShaderInfoLog(r)??`(no log)`;throw e.deleteShader(r),new b(`${t===e.VERTEX_SHADER?`Vertex`:`Fragment`} shader failed to compile:\n${i}\n${x(n)}`)}return r}function C(e,t,n,r={}){let i=S(e,e.VERTEX_SHADER,t),a;try{a=S(e,e.FRAGMENT_SHADER,n)}catch(t){throw e.deleteShader(i),t}let o=e.createProgram();if(!o)throw new b(`Could not create a program (is the context lost?)`);e.attachShader(o,i),e.attachShader(o,a);for(let[t,n]of Object.entries(r))e.bindAttribLocation(o,n,t);if(e.linkProgram(o),e.detachShader(o,i),e.detachShader(o,a),e.deleteShader(i),e.deleteShader(a),!e.getProgramParameter(o,e.LINK_STATUS)&&!e.isContextLost()){let t=e.getProgramInfoLog(o)??`(no log)`;throw e.deleteProgram(o),new b(`Shader program failed to link:\n${t}`)}return o}var w=e=>e instanceof Float32Array?e:typeof e==`number`?Float32Array.of(e):typeof e==`boolean`?Float32Array.of(+!!e):Float32Array.from(e),T=e=>typeof e==`number`?Int32Array.of(Math.round(e)):typeof e==`boolean`?Int32Array.of(+!!e):Int32Array.from(e,e=>Math.round(e));function E(e,t){let n=new Map,r=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<r;i++){let r=e.getActiveUniform(t,i);if(!r)continue;let a=e.getUniformLocation(t,r.name);if(!a)continue;let o=r.name.endsWith(`[0]`)?r.name.slice(0,-3):r.name;n.set(o,{location:a,type:r.type})}return(t,r)=>{let i=n.get(t);if(!i)return;let{location:a,type:o}=i;switch(o){case e.FLOAT:typeof r==`number`?e.uniform1f(a,r):e.uniform1fv(a,w(r));break;case e.FLOAT_VEC2:e.uniform2fv(a,w(r));break;case e.FLOAT_VEC3:e.uniform3fv(a,w(r));break;case e.FLOAT_VEC4:e.uniform4fv(a,w(r));break;case e.INT:case e.BOOL:case e.SAMPLER_2D:typeof r==`number`?e.uniform1i(a,Math.round(r)):e.uniform1iv(a,T(r));break;case e.FLOAT_MAT2:e.uniformMatrix2fv(a,!1,w(r));break;case e.FLOAT_MAT3:e.uniformMatrix3fv(a,!1,w(r));break;case e.FLOAT_MAT4:e.uniformMatrix4fv(a,!1,w(r))}}}function D(e,t){e(`u_time`,t.time),e(`u_resolution`,[t.width,t.height]),e(`u_dpr`,t.dpr),e(`u_pointer`,[t.pointer.x,t.pointer.y]),e(`u_pointerActive`,t.pointer.active),e(`u_tap`,[t.pointer.tapX,t.pointer.tapY,t.pointer.tapTime])}var O=`attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;function k(e){return(t,n)=>{let r=C(t,O,e,{a_position:0}),i=E(t,r),a=t.createBuffer();return t.bindBuffer(t.ARRAY_BUFFER,a),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW),{draw(e){t.useProgram(r),t.bindBuffer(t.ARRAY_BUFFER,a),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),D(i,e),n(i,e),t.drawArrays(t.TRIANGLES,0,3)},dispose(){t.deleteBuffer(a),t.deleteProgram(r)}}}}var A={setAnimate(){},setTimeScale(){},setClearColor(){},invalidate(){},destroy(){}};function j(e,t){let n=document.createElement(`canvas`);n.setAttribute(`aria-hidden`,`true`),n.style.cssText=`position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .5s ease`;let r=null;try{r=n.getContext(`webgl`,{alpha:!1,antialias:!0,depth:!1,stencil:!1,premultipliedAlpha:!0,preserveDrawingBuffer:y,powerPreference:`high-performance`})}catch{r=null}if(!r)return t.onStatus?.(`unsupported`),A;let i=r;e.prepend(n);let a=null,o=!1,s=!1,c=!0,l=!1,u=t.animate??!0,d=t.timeScale??1,f=t.clearColor??null,p=t.startTime??0,m=0,h=0,g=1,_=1,b=1,x=!1,S=0,C=0,w={x:0,y:0,active:0,down:!1,tapX:0,tapY:0,tapTime:-1e4},T={x:0,y:0,active:0},E=()=>{try{a=t.scene(i,t.apply),n.style.visibility=``,t.onStatus?.(`ready`)}catch(e){a=null,n.style.visibility=`hidden`;let r=e instanceof Error?e.message:String(e);console.error(`[three-d] WebGL setup failed\n${r}`),t.onStatus?.(`error`,r)}},D=e=>{if(!a||o||!S||!C)return;let t=u&&e>0,r=t?1-Math.exp(-e*7):1,s=t?1-Math.exp(-e*4):1;w.x+=(T.x-w.x)*r,w.y+=(T.y-w.y)*r,w.active+=(T.active-w.active)*s,i.viewport(0,0,g,_),f&&(i.clearColor(f[0],f[1],f[2],1),i.clear(i.COLOR_BUFFER_BIT)),a.draw({gl:i,time:p,delta:e,width:g,height:_,dpr:b,pointer:w}),l||(l=!0,n.style.opacity=`1`)},O=()=>u&&c&&!o&&!s&&a!==null,k=e=>{m=0;let t=O(),n=h?Math.min((e-h)/1e3,.05):0;t&&(p+=n*d),h=t?e:0,D(n),t&&(m=requestAnimationFrame(k))},j=()=>{m||s||o||(m=requestAnimationFrame(k))},M=()=>{if(!S||!C)return;let e=Math.min(window.devicePixelRatio||1,t.dprCap??2),r=t.maxPixels??24e5;S*C*e*e>r&&(e=Math.sqrt(r/(S*C)));let i=Math.max(1,Math.round(S*e)),a=Math.max(1,Math.round(C*e));if(b=e,n.width!==i||n.height!==a){let e=i/g,t=a/_;w.x*=e,w.y*=t,T.x*=e,T.y*=t,n.width=i,n.height=a}g=i,_=a,x||(w.x=T.x=i*.5,w.y=T.y=a*.5),j()},N=new ResizeObserver(e=>{let t=e[0]?.contentRect;t&&(S=t.width,C=t.height,M())});N.observe(e);let P=null,F=()=>{P?.removeEventListener(`change`,F),P=window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`),P.addEventListener(`change`,F),M()};F();let I=e=>{let t=n.getBoundingClientRect();return{x:(e.clientX-t.left)/Math.max(t.width,1)*g,y:(1-(e.clientY-t.top)/Math.max(t.height,1))*_}},L=e=>{let t=I(e);T.x=t.x,T.y=t.y,T.active=1,x||(x=!0,w.x=t.x,w.y=t.y),O()||j()},R=()=>{T.active=0,w.down=!1,O()||j()},z=e=>{L(e);let t=I(e);w.down=!0,w.tapX=t.x,w.tapY=t.y,w.tapTime=p},B=()=>{w.down=!1,O()||j()};e.addEventListener(`pointermove`,L),e.addEventListener(`pointerdown`,z),e.addEventListener(`pointerup`,B),e.addEventListener(`pointercancel`,R),e.addEventListener(`pointerleave`,R);let V=v(e,e=>{c=e,h=0,e&&j()}),H=e=>{e.preventDefault(),o=!0,a=null,m&&cancelAnimationFrame(m),m=0},U=()=>{o=!1,h=0,E(),j()};return n.addEventListener(`webglcontextlost`,H),n.addEventListener(`webglcontextrestored`,U),E(),{setAnimate(e){u=e,h=0,j()},setTimeScale(e){d=e},setClearColor(e){f=e,j()},invalidate:j,destroy(){s=!0,m&&cancelAnimationFrame(m),m=0,N.disconnect(),P?.removeEventListener(`change`,F),V(),e.removeEventListener(`pointermove`,L),e.removeEventListener(`pointerdown`,z),e.removeEventListener(`pointerup`,B),e.removeEventListener(`pointercancel`,R),e.removeEventListener(`pointerleave`,R),n.removeEventListener(`webglcontextlost`,H),n.removeEventListener(`webglcontextrestored`,U),o||a?.dispose(),a=null,i.getExtension(`WEBGL_lose_context`)?.loseContext(),n.remove()}}}var M=e(),N=k(`${m}${h}
uniform vec3 u_bg;
uniform vec3 u_navy;
uniform vec3 u_cobalt;
uniform vec3 u_blue;
uniform vec3 u_violet;
uniform vec3 u_ice;
uniform float u_strength;
uniform float u_grain;
#define FBM_OCTAVES 3
${g}${_}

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
`),P=[`--site-bg`,`--brand-navy`,`--brand-cobalt`,`--brand-blue`,`--brand-violet`,`--brand-ice`],F=[`#fcfcfa`,`#1a0b10`,`#d0142a`,`#ff4558`,`#ff97a8`,`#ffc2cc`].map(s);function I({animate:e}){let t=r.useRef(null),n=r.useRef(null),i=f(P,F),a=p(i[0])<.35,o=r.useRef({linear:i.map(c),dark:a});return r.useEffect(()=>{o.current={linear:i.map(c),dark:a},n.current?.invalidate()},[i,a]),r.useEffect(()=>{let e=t.current;if(!e)return;let r=j(e,{scene:N,apply:e=>{let{linear:t,dark:n}=o.current;e(`u_bg`,t[0]),e(`u_navy`,t[1]),e(`u_cobalt`,t[2]),e(`u_blue`,t[3]),e(`u_violet`,t[4]),e(`u_ice`,t[5]),e(`u_strength`,n?.68:.85),e(`u_grain`,n?.03:.022)},animate:!1,startTime:8,dprCap:1,maxPixels:9e5});return n.current=r,()=>{r.destroy(),n.current=null}},[]),r.useEffect(()=>{n.current?.setAnimate(e)},[e]),(0,M.jsx)(`div`,{ref:t,"aria-hidden":`true`,className:`absolute inset-0`})}export{I as default};