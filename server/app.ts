import { createServer } from "node:http"
import sirv from "sirv"
import { createChat } from "../lib/handler.ts"
import type { Config } from "../lib/config.ts"

export function portfolioServer(config: Config) {
  const chat = createChat(config)
  const files = sirv("dist", { etag: true, brotli: true })
  return createServer((req, res) => {
    if (req.url?.split("?")[0] === "/api/chat") return chat(req, res)
    files(req, res)
  })
}
