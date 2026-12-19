import { expect, test } from "@playwright/test"
import { portfolioServer } from "../server/app.ts"
import { profile } from "../src/data/profile.ts"
import { maxQuestion } from "../src/chat.ts"

const server = portfolioServer({ LLM_PROVIDER: "gemini", RATE_LIMIT_MAX: 100 })
test.beforeAll(async () => {
  await new Promise<void>(resolve => server.listen(4391, "127.0.0.1", resolve))
})
test.afterAll(() => { server.close() })

test("desktop chat, cards, copy, history, stop, theme and keyboard", async ({ page, context }, info) => {
  const errors: string[] = []
  page.on("pageerror", error => errors.push(error.message))
  page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()) })
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  const button = (name: string) => page.getByRole("button", { name, exact: true })
  await expect(button("Projects")).toBeVisible()
  await expect(page.locator(".app")).toHaveCSS("background-color", "rgb(0, 0, 0)")
  await page.screenshot({ path: info.outputPath("desktop.png") })
  await button("Projects").click()
  const log = page.getByRole("log")
  await expect(log.getByRole("heading", { level: 2 })).toHaveText(["Personal projects", "Freelance work", "Internships"])
  await expect(log.getByRole("heading", { level: 3 })).toHaveText(["OrderX", "Topic Flow", "LeetScope", "WallX", "Wyreflow Technology", "Volga Infosys"])
  const order = log.getByRole("article").first()
  await expect(order).toContainText("outstanding")
  await expect(order).toContainText("MongoDB Atlas")
  await expect(order).toContainText("Google sign-in")
  await expect(page.getByText(/500\+ painters/)).toBeVisible()
  await button("Copy reply").click()
  await expect(page.getByText("Copied")).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/Personal projects.*OrderX.*Google sign-in.*LeetScope.*Freelance work.*WallX.*Internships.*Volga Infosys/s)
  await page.keyboard.press("Control+k")
  await expect(page.getByRole("searchbox")).toBeFocused()
  const input = page.getByRole("textbox")
  // Keep the request pending so Stop is testable even with instant local replies.
  await page.route("**/api/chat", () => {})
  await input.fill("Tell me about")
  await input.press("Shift+Enter")
  await input.pressSequentially("your skills")
  await input.press("Enter")
  await button("Stop generating").click()
  await expect(page.getByText("Generation stopped")).toBeVisible()
  await button("Collapse sidebar").click()
  await button("Open sidebar").click()
  await button("Use light theme").click()
  await page.reload()
  await expect(button("Use dark theme")).toBeVisible()
  await page.screenshot({ path: info.outputPath("light.png") })
  await button("Show me your best projects").click()
  await expect(page.getByRole("link", { name: "View project" })).toHaveCount(5)
  await expect(page.getByRole("heading", { name: "Frontend" })).toBeVisible()
  await expect(page.getByText("Generation stopped")).toBeVisible()
  await button("Delete chat Show me your best projects").click()
  await expect(button("Projects")).toBeVisible()
  expect(errors).toEqual([])
})

test("dictation revises interim speech, keeps typed text and waits for Send", async ({ page }) => {
  await page.addInitScript(() => {
    class Speech {
      onstart!: () => void
      onend!: () => void
      onresult!: (e: { results: { transcript: string }[][] }) => void
      start() {
        this.onstart()
        this.onresult({ results: [[{ transcript: "order" }]] })
        this.onresult({ results: [[{ transcript: "order X" }]] })
      }
      stop() { this.onend() }
      abort() { this.onresult({ results: [[{ transcript: "late result" }]] }); this.onend() }
    }
    Object.assign(window, { SpeechRecognition: Speech })
  })
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto("/")
  const input = page.getByRole("textbox")
  const mic = page.getByRole("button", { name: "Start voice input" })
  await input.fill("Tell me about")
  await mic.click()
  await expect(input).toHaveValue("Tell me about order X")
  await page.getByRole("button", { name: "Stop voice input" }).click()
  await expect(page.getByRole("log")).toHaveCount(0)
  await input.fill("Show me order X")
  await page.getByRole("button", { name: "Send message" }).click()
  await expect(page.getByRole("heading", { name: "OrderX" })).toBeVisible()
  await mic.click()
  await input.fill("Show me personal projects")
  await expect(input).toHaveValue("Show me personal projects")
  await mic.click()
  await page.getByRole("button", { name: "Send message" }).click()
  await expect(input).toHaveValue("")
  await expect(page.getByRole("log").getByRole("article")).toHaveCount(2)
})

test("voice input handles denied permissions and unsupported browsers without losing drafts", async ({ page }) => {
  await page.addInitScript(() => {
    class Speech {
      onerror!: (e: { error: string }) => void
      start() { this.onerror({ error: "not-allowed" }) }
    }
    Object.assign(window, { SpeechRecognition: undefined, webkitSpeechRecognition: Speech })
  })
  await page.goto("/")
  const input = page.getByRole("textbox")
  const mic = page.getByRole("button", { name: "Start voice input" })
  await input.fill("My question")
  await mic.click()
  await expect(page.getByRole("alert")).toContainText("Microphone access is blocked")
  await page.evaluate(() => Object.assign(window, { webkitSpeechRecognition: undefined }) && undefined)
  await mic.click()
  await expect(page.getByRole("alert")).toContainText("isn’t supported")
  await expect(input).toHaveValue("My question")
})

test("360px drawer, focus, chips and experience cards fit", async ({ page }, info) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto("/")
  const open = page.getByLabel("Open sidebar")
  await expect(page.getByRole("textbox")).toBeInViewport()
  await expect(page.getByRole("button", { name: "Contact" })).toBeInViewport()
  await page.screenshot({ path: info.outputPath("mobile.png") })
  await open.click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(open).toBeFocused()
  await page.getByRole("button", { name: "Experience" }).click()
  await expect(page.getByRole("article")).toHaveCount(3)
  await page.screenshot({ path: info.outputPath("experience.png") })
  expect(await page.getByRole("log").evaluate(el => el.scrollWidth <= el.clientWidth)).toBeTruthy()
  await open.click()
  await page.getByRole("dialog").getByRole("button", { name: "New chat" }).click()
  await expect(page.getByRole("textbox")).toBeFocused()
})

test("about is readable without JavaScript", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto("/")
  await page.getByRole("link").click()
  await expect(page.getByRole("heading", { name: "Experience" })).toBeVisible()
  await expect(page.getByText(/CGPA 8.83/)).toBeVisible()
  await page.close()
})

test("fallback handles outages and rate limits", async ({ page }) => {
  await page.goto("/")
  await page.route("**/api/chat", route => route.fulfill({ status: 503 }))
  await page.getByRole("button", { name: "Where did you study?" }).click()
  await expect(page.getByText(/8.83/)).toBeVisible()
  await page.route("**/api/chat", route => route.fulfill({ status: 429 }))
  await page.getByRole("textbox").fill("What is your stack?")
  await page.getByRole("textbox").press("Enter")
  await expect(page.getByRole("heading", { name: "Frontend" })).toBeVisible()
  await expect(page.getByText("Local profile")).toHaveCount(2)
})

test("resume-based about and AI project answers work without an API", async ({ page }) => {
  await page.route("**/api/chat", route => route.fulfill({ status: 503 }))
  await page.goto("/")
  await page.getByRole("button", { name: "About", exact: true }).click()
  const log = page.getByRole("log")
  await expect(log).toContainText("Bengaluru")
  await expect(log).toContainText("30%")
  await expect(log).toContainText("40%")
  await page.getByRole("textbox").fill("Tell me about Topic Flow")
  await page.getByRole("textbox").press("Enter")
  await expect(log.getByRole("heading", { name: "Topic Flow" })).toBeVisible()
  await expect(log).toContainText("JSON node")
  await expect(log).toContainText("React Flow")
})

test("long job descriptions, full answers and resume controls on mobile", async ({ page }, info) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto("/")
  const input = page.getByRole("textbox")
  await input.fill("x".repeat(maxQuestion + 1))
  await expect(page.getByRole("alert")).toContainText("Remove 1")
  await expect(page.getByLabel("Send message")).toBeDisabled()
  await input.fill("Job description: " + "Build dashboards. ".repeat(90) + "Docker")
  await input.press("Enter")
  const log = page.getByRole("log")
  await expect(log.getByText(/skills that match/)).toBeInViewport()
  for (const job of profile.experience) {
    for (const line of job.highlights) await expect(log.getByText(line)).toBeVisible()
  }
  await log.getByRole("button", { name: "View resume" }).click()
  const viewer = page.getByRole("dialog")
  await expect(viewer.getByRole("link", { name: "Open resume in Google Drive" })).toHaveAttribute("href", profile.links.resume)
  await expect(viewer.locator("canvas")).toBeVisible()
  await viewer.getByLabel("Zoom in").click()
  await expect(viewer.getByLabel("Fit to width")).toHaveText("125%")
  await viewer.getByLabel("Fit to width").click()
  await expect(viewer.getByLabel("Fit to width")).toHaveText("100%")
  await expect(viewer.getByRole("status")).toHaveCount(0)
  await expect(viewer.getByText("EDUCATION", { exact: true })).toBeVisible()
  await page.screenshot({ path: info.outputPath("resume.png") })
  await viewer.getByLabel("Close resume").click()
  await expect(log.getByRole("button", { name: "View resume" })).toBeInViewport()
})

test("the Drive link remains available if the PDF cannot load", async ({ page }) => {
  await page.route("**/sagar-chaurasia.pdf", route => route.fulfill({ status: 404 }))
  await page.goto("/?resume")
  const viewer = page.getByRole("dialog")
  await expect(viewer.getByRole("alert").getByRole("link")).toHaveAttribute("href", profile.links.resume)
  await viewer.getByLabel("Close resume").click()
  await expect(page.getByRole("textbox")).toBeVisible()
})
