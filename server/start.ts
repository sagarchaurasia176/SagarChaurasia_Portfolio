import { existsSync } from "node:fs"
import { serverConfig } from "../lib/config.ts"
import { portfolioServer } from "./app.ts"

if (existsSync(".env.local")) process.loadEnvFile(".env.local")
portfolioServer(serverConfig(process.env)).listen(Number(process.env.PORT || 3000))
