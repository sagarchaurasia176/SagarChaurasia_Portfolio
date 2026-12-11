import { z } from "zod"

const schema = z.object({
  GEMINI_API_KEY: z.string().trim().optional(),
  LLM_PROVIDER: z.literal("gemini").default("gemini"),
  LLM_MODEL: z.string().trim().regex(/^[a-zA-Z0-9._-]*$/).optional(),
  RATE_LIMIT_MAX: z.coerce.number().int().min(1).max(10000).default(20),
})

export function configuration(env: Record<string, string | undefined>) {
  const result = schema.safeParse(env)
  if (!result.success) {
    throw new Error("Invalid chat configuration. Check " + result.error.issues.map(issue => issue.path.join(".")).join(", ") + " against .env.example.")
  }
  if (!result.data.GEMINI_API_KEY) {
    console.warn("GEMINI_API_KEY is missing. Chat will use local portfolio answers.")
  }
  return result.data
}

export type Config = ReturnType<typeof configuration>
