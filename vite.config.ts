import { defineConfig, loadEnv, type PreviewServer, type ViteDevServer } from "vite"
import { brotliCompressSync, constants } from "node:zlib"
import { readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { configuration } from "./lib/config.ts"
import { createChat } from "./lib/handler.ts"
import { aboutPage, metadata } from "./server/pages.ts"

function installRoutes(server: ViteDevServer | PreviewServer) {
  const chat = createChat(configuration(loadEnv(server.config.mode, process.cwd(), "")))
  server.middlewares.use("/api/chat", chat)
  server.middlewares.use("/about", (_req, res) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8")
    res.end(aboutPage())
  })
}

export default defineConfig({
  plugins: [react(), tailwindcss(), {
    name: "portfolio",
    enforce: "post",
    configureServer: installRoutes,
    configurePreviewServer: installRoutes,
    transformIndexHtml: html => html.replace("<!-- metadata -->", metadata()),
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "about/index.html", source: aboutPage() })
    },
    // Vite replaces lazy-import preload markers after generateBundle.
    async writeBundle(output, bundle) {
      if (!output.dir) return
      for (const file of Object.values(bundle)) {
        if (!/\.(js|css)$/.test(file.fileName)) continue
        const path = join(output.dir, file.fileName)
        const data = await readFile(path)
        const source = brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } })
        await writeFile(path + ".br", source)
      }
    },
  }],
})
