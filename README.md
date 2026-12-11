# Sagar’s conversational portfolio

The homepage is a React chat. The same public profile supplies the assistant, project and experience cards, metadata, and the static [/about](/about) page. Vite serves both routes during development. A small Node server serves the production build and streaming API.

## Local development

Use Node.js 22.18+ and npm. From the directory containing this README, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. No key is required for the built-in profile answers. On a fresh clone, copy `.env.example` to `.env.local` if you want to customize the server. Restart after editing it.

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | empty | Enables Gemini. Without it, the server logs a startup warning and streams local answers. |
| `LLM_PROVIDER` | `gemini` | Provider registered in `lib/llm.ts`. Only Gemini is implemented. |
| `LLM_MODEL` | empty | Uses `gemini-3.1-flash-lite` when blank. Set a [Gemini model ID](https://ai.google.dev/gemini-api/docs/models) to override it. |
| `RATE_LIMIT_MAX` | `20` | Requests per IP per ten minutes, from 1 to 10,000. |

Keep credentials in the hosting environment or ignored `.env.local`. Never use a `VITE_` prefix for secrets. The original tracked `.env` contains a legacy contact-form variable that this app no longer uses. Keep private settings out of that file. Startup validation reports invalid field names without printing their values.

## Editing the portfolio

1. Edit [src/data/profile.ts](src/data/profile.ts). Add a verified fact to the appropriate field or append a project or job. Use unique project and company names because saved chats reference them. Everything in this file is public.
2. For a new topic, update `lookup` in [src/chat.ts](src/chat.ts) with keywords and a response that reads the new data. For example, adding a skill to an existing category already makes it available in stack answers. Add matching tests in [tests/chat.test.ts](tests/chat.test.ts).
3. Rebuild to update the static HTML and metadata. Search the profile for `TODO` to find unconfirmed details.

## Chat behavior

Press Enter to send, Shift+Enter for a newline and Ctrl/Cmd+K for a new chat. History stays in local storage on the visitor’s browser, with up to 25 chats and 50 saved exchanges per chat. The sidebar can delete individual chats.

`POST /api/chat` accepts JSON like

```json
{"messages":[{"role":"user","content":"Tell me about WallX"}]}
```

Messages alternate roles and end with a user question. The client sends up to four prior exchanges and the current question. Zod caps the request at ten messages and 500 characters per question. The server streams JSON in SSE data lines with `delta`, optional `reset` on interruption, then `done` with optional card names. Stop cancels the request. Gemini receives the public profile and recent conversation, with a 768-token output limit and a 20-second timeout. A missing key or provider failure activates keyword matching. A missing API route also triggers the browser fallback. Validation and rate-limit errors are shown directly.

To add a provider, implement the async generator signature in [lib/llm.ts](lib/llm.ts), register it there, extend the schema in [lib/config.ts](lib/config.ts), and update the environment template and tests.

## Build, test and serve

```sh
npm run lint
npm test
npm run build
npm run test:e2e
npm start
```

The build checks strict TypeScript, bundles the client and emits `dist/about/index.html`. Browser tests use installed Google Chrome and the built site on port 4391 with fake or local responses. `npm run preview` also serves the chat API.

For production, keep the source tree and dependencies alongside `dist` and run `npm start` with Node 22.18+ and `PORT` (default 3000). The server reads runtime environment variables and, if present, `.env.local`. Serve over HTTPS for clipboard access. A static-only host can serve `dist` with directory indexes for `/about`, but only local keyword answers will be available without the Node route.

The rate limiter uses the socket IP in memory, per server process. A reverse proxy can make visitors share a single quota. For proxied or multi-instance deployments, enforce per-client limits at the trusted edge, size the Node limit accordingly and disable proxy buffering on `/api/chat`. No forwarded headers are trusted by default.
