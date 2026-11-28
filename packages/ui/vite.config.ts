// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { fileURLToPath } from "node:url"
import { execFile } from "node:child_process"

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  root: r("./site"),
  // Sub-path deploys (GitHub Pages project site): BASE_PATH=/senova-tools/ npm run build
  base: process.env.BASE_PATH ?? "/",
  publicDir: r("./public"),
  plugins: [react(), tailwindcss(), {
      name: "watch-src",
      configureServer(server) {
        server.watcher.add(r("./src"))
        // Regenerate site metadata when examples or blocks change (debounced).
        let t: ReturnType<typeof setTimeout> | undefined
        const regen = (file: string) => {
          if (!/[\\/]src[\\/](examples|blocks|components|hooks)[\\/]/.test(file)) return
          clearTimeout(t)
          t = setTimeout(() => execFile(process.execPath, [r("./scripts/build-registry.ts")], () => {}), 300)
        }
        server.watcher.on("add", regen).on("change", regen).on("unlink", regen)
      },
    }],
  resolve: {
    alias: [
      { find: /^@\/lib\/(.*)$/, replacement: r("./src/lib/") + "$1" },
      { find: /^@\/hooks\/(.*)$/, replacement: r("./src/hooks/") + "$1" },
      { find: /^@\/components\/ui\/(.*)$/, replacement: r("./src/components/") + "$1" },
      { find: /^@\/components\/blocks\/(.*)$/, replacement: r("./src/blocks/") + "$1" },
      { find: /^@site\/(.*)$/, replacement: r("./site/src/") + "$1" },
    ],
  },
  server: { port: 5173, host: "127.0.0.1", fs: { allow: [r("../..")] } },
  build: { outDir: r("./dist/site"), emptyOutDir: true, chunkSizeWarningLimit: 4000 },
})
