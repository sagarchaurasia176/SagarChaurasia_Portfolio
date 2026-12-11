import { existsSync } from "node:fs"
import { configuration } from "../lib/config.ts"
import { portfolioServer } from "./app.ts"

if (existsSync(".env.local")) process.loadEnvFile(".env.local")
portfolioServer(configuration(process.env)).listen(Number(process.env.PORT || 3000))
