// Optional browser regression suite: npm install --no-save playwright
// Then: npx playwright install chromium && pnpm build && node tests/theme.mjs
// The HTTP API is mocked; this suite never writes to the real database.
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { resolve, extname } from "node:path"

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright")
const project = fileURLToPath(new URL("../", import.meta.url))
const server = createServer(async (request, response) => {
  let pathname = decodeURIComponent(
    new URL(request.url, "http://localhost").pathname,
  )
  pathname = pathname.replace(/^\/PROJETO_INTEGRADOR(?=\/)/, "")
  const path = resolve(
    project,
    "." + pathname + (pathname.endsWith("/") ? "index.html" : ""),
  )
  if (!path.startsWith(project)) {
    response.writeHead(403).end()
    return
  }
  try {
    const data = await readFile(path)
    const type = {
      ".html": "text/html",
      ".js": "text/javascript",
      ".css": "text/css",
      ".webp": "image/webp",
      ".png": "image/png",
      ".jpg": "image/jpeg",
    }[extname(path)]
    response
      .writeHead(200, { "Content-Type": type || "application/octet-stream" })
      .end(data)
  } catch {
    response.writeHead(404).end()
  }
})
await new Promise((done) => server.listen(0, "127.0.0.1", done))
const base = `http://127.0.0.1:${server.address().port}`
let browser
let checks = 0
const check = (value, message) => {
  assert.ok(value, message)
  checks++
}
const hair = {
  cut: "repicado",
  length: 2,
  color: "#4a2c20",
  texture: "ondulado",
  style: "natural",
  face: "oval",
}
const fixture = {
  user: {
    id: 1,
    name: "Pedro com um nome muito longo para testar o cabeçalho",
    email: "pedro@example.test",
  },
  profile: {
    name: "Pedro",
    email: "pedro@example.test",
    prefs: [],
    face: "oval",
    texture: "ondulado",
    length: 2,
  },
  looks: [
    {
      id: 1,
      name: "Meu visual",
      hair,
      favorite: true,
      createdAt: "2026-12-01T12:00:00Z",
    },
  ],
}
async function context(options = {}, signedIn = false) {
  const ctx = await browser.newContext({ colorScheme: "light", ...options })
  await ctx.route("**/api/index.php*", (route) =>
    route.fulfill({
      json: signedIn ? fixture : { user: null, profile: null, looks: [] },
    }),
  )
  await ctx.route("https://fonts.googleapis.com/**", (route) => route.abort())
  return ctx
}
async function ready(page, entry = "site/", route = "cuidados") {
  await page.goto(`${base}/${entry}#/${route}`)
  await page.locator('main[aria-busy="false"]').waitFor()
}
const theme = (page) => page.locator("html").getAttribute("data-theme")
const expectTheme = (page, value) =>
  page.waitForFunction(
    (expected) => document.documentElement.dataset.theme === expected,
    value,
  )
async function setTheme(page, value) {
  if ((await theme(page)) !== value)
    await page.getByRole("button", { name: "Modo escuro", exact: true }).click()
  await expectTheme(page, value)
}

try {
  const launch = { headless: true, args: ["--no-sandbox"] }
  if (process.env.CHROMIUM_MODULE) {
    const binary = (await import(process.env.CHROMIUM_MODULE)).default
    launch.executablePath = await binary.executablePath()
    launch.args = binary.args
  }
  browser = await chromium.launch(launch)
  const ctx = await context()
  const page = await ctx.newPage()
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  await ready(page)
  check(
    (await theme(page)) === "light",
    "First visit follows light system preference",
  )
  await setTheme(page, "dark")
  check(
    (await page
      .getByRole("button", { name: "Modo escuro", exact: true })
      .getAttribute("aria-pressed")) === "true",
    "Toggle announces the active theme",
  )
  check(
    (await page.evaluate(() => localStorage.getItem("hairstyle-theme"))) ===
      "dark",
    "Explicit choice is persisted",
  )
  await page.reload()
  await page.locator('main[aria-busy="false"]').waitFor()
  check((await theme(page)) === "dark", "Reload preserves theme")
  await page.emulateMedia({ colorScheme: "light" })
  check(
    (await theme(page)) === "dark",
    "Explicit theme takes precedence over system",
  )

  const other = await ctx.newPage()
  await ready(other, "", "entrar")
  check(
    (await theme(other)) === "dark",
    "Root entry shares the saved preference",
  )
  await other.getByLabel("E-mail", { exact: true }).fill("teste@example.test")
  await other.getByLabel("Senha", { exact: true }).fill("SenhaDeTeste123")
  await other.getByLabel("Senha", { exact: true }).focus()
  await setTheme(page, "light")
  await expectTheme(other, "light")
  check(
    (await other.getByLabel("E-mail", { exact: true }).inputValue()) ===
      "teste@example.test",
    "Cross-tab theme change preserves email",
  )
  check(
    (await other.getByLabel("Senha", { exact: true }).inputValue()) ===
      "SenhaDeTeste123",
    "Cross-tab theme change preserves password",
  )
  check(
    await other.evaluate(() => document.activeElement?.name === "password"),
    "Cross-tab theme change preserves input focus",
  )
  await other
    .getByRole("button", { name: "Modo escuro", exact: true })
    .press("Space")
  await expectTheme(other, "dark")
  await expectTheme(page, "dark")
  check(
    (await other.getByLabel("Senha", { exact: true }).inputValue()) ===
      "SenhaDeTeste123",
    "Keyboard toggle preserves the form",
  )
  await page.evaluate(() => localStorage.removeItem("hairstyle-theme"))
  await page.reload()
  await page.locator('main[aria-busy="false"]').waitFor()
  await expectTheme(page, "light")
  await page.emulateMedia({ colorScheme: "dark" })
  await expectTheme(page, "dark")
  await page.emulateMedia({ colorScheme: "light" })
  await expectTheme(page, "light")
  await page.evaluate(() =>
    localStorage.setItem("hairstyle-theme", "invalid-value"),
  )
  await other.emulateMedia({ colorScheme: "dark" })
  await expectTheme(other, "dark")
  check(
    (await theme(other)) === "dark",
    "Invalid preference falls back to system",
  )
  await page.evaluate(() => localStorage.clear())
  await expectTheme(other, "dark")
  check(errors.length === 0, `No JavaScript errors: ${errors.join(", ")}`)
  await ctx.close()

  // Inline initialization must work even before the app module runs.
  for (const entry of [
    "",
    "site/",
    "dist/",
    "PROJETO_INTEGRADOR/",
    "PROJETO_INTEGRADOR/site/",
  ]) {
    const early = await context({ colorScheme: "dark" })
    await early.route("**/assets/*.js*", (route) => route.abort())
    const p = await early.newPage()
    await p.goto(`${base}/${entry}`, { waitUntil: "domcontentloaded" })
    check(
      (await theme(p)) === "dark",
      `${entry || "root"}: dark theme before app initialization`,
    )
    check(
      (await p.evaluate(
        () => getComputedStyle(document.body).backgroundColor,
      )) === "rgb(21, 18, 27)",
      `${entry || "root"}: no white body before app initialization`,
    )
    await early.close()
  }

  for (const blocked of ["read", "write"]) {
    const storage = await context({ colorScheme: "dark" })
    await storage.addInitScript((mode) => {
      if (mode === "read")
        Object.defineProperty(window, "localStorage", {
          get() {
            throw new DOMException("Storage disabled", "SecurityError")
          },
        })
      else
        Storage.prototype.setItem = () => {
          throw new DOMException("Quota exceeded", "QuotaExceededError")
        }
    }, blocked)
    const p = await storage.newPage()
    await ready(p)
    await setTheme(p, "light")
    await setTheme(p, "dark")
    check(
      (await theme(p)) === "dark",
      `Theme works with blocked storage ${blocked}`,
    )
    await storage.close()
  }

  const legacy = await context()
  await legacy.addInitScript(() =>
    Object.defineProperty(window, "matchMedia", { value: undefined }),
  )
  const legacyPage = await legacy.newPage()
  await ready(legacyPage)
  await setTheme(legacyPage, "dark")
  check(
    (await theme(legacyPage)) === "dark",
    "Manual choice works without system theme support",
  )
  await legacy.close()

  const failedService = await context({ colorScheme: "dark" })
  await failedService.route("**/api/index.php*", (route) =>
    route.fulfill({
      status: 503,
      json: { error: "Falha temporária de teste" },
    }),
  )
  const failurePage = await failedService.newPage()
  await ready(failurePage)
  check(
    await failurePage.getByRole("alert").isVisible(),
    "Service errors remain visible in dark mode",
  )
  await setTheme(failurePage, "light")
  check(
    await failurePage.getByRole("alert").isVisible(),
    "Changing theme preserves service errors",
  )
  await failurePage.getByRole("button", { name: "Fechar mensagem" }).click()
  check(
    (await failurePage.getByRole("alert").count()) === 0,
    "Error dismissal still works",
  )
  await failedService.close()

  const authenticated = await context({ colorScheme: "dark" }, true)
  const auth = await authenticated.newPage()
  const authOther = await authenticated.newPage()
  auth.on("pageerror", (error) => errors.push(error.message))
  await ready(auth, "site/", "simulador")
  await ready(authOther)
  await auth.getByRole("button", { name: "Salvar visual", exact: true }).click()
  await auth.getByRole("dialog").waitFor()
  await auth
    .getByLabel("Nome do visual", { exact: true })
    .fill("Meu teste de tema")
  await setTheme(authOther, "light")
  await expectTheme(auth, "light")
  check(
    await auth.getByRole("dialog").isVisible(),
    "Cross-tab switch keeps save dialog open",
  )
  check(
    (await auth.getByLabel("Nome do visual", { exact: true }).inputValue()) ===
      "Meu teste de tema",
    "Cross-tab switch keeps dialog data",
  )
  check(
    await auth.evaluate(
      () =>
        document.activeElement?.getAttribute("aria-label") === "Nome do visual",
    ),
    "Cross-tab switch keeps dialog focus",
  )
  await auth.getByRole("button", { name: "Fechar", exact: true }).click()
  await auth.getByRole("tab", { name: "Cor", exact: true }).click()
  const color = auth.locator('input[type="color"]')
  await color.fill("#a8431f")
  const before = await auth.locator(".stage-art").getAttribute("aria-label")
  await setTheme(auth, "dark")
  check(
    (await auth
      .getByRole("tab", { name: "Cor", exact: true })
      .getAttribute("aria-selected")) === "true",
    "Theme switch preserves simulator tab",
  )
  check(
    (await color.inputValue()) === "#a8431f",
    "Theme switch preserves custom hair color",
  )
  check(
    (await auth.locator(".stage-art").getAttribute("aria-label")) === before,
    "Theme switch preserves hair preview",
  )

  const routes = [
    "inicio",
    "estilos",
    "simulador",
    "rosto",
    "cuidados",
    "profissionais",
    "sobre",
    "contato",
    "entrar",
    "cadastro",
    "recuperar",
    "redefinir",
    "dashboard",
    "perfil",
    "visuais",
    "comparar",
    "sistema",
  ]
  for (const width of [320, 390, 768, 1280, 1440, 1920]) {
    await auth.setViewportSize({ width, height: 900 })
    for (const mode of ["dark", "light"]) {
      await setTheme(auth, mode)
      for (const route of routes) {
        await auth.evaluate((r) => {
          location.hash = "/" + r
        }, route)
        await auth.waitForFunction(
          (r) =>
            document
              .querySelector('.site-header [aria-current="page"]')
              ?.getAttribute("data-key") === r ||
            ![
              "inicio",
              "estilos",
              "simulador",
              "cuidados",
              "profissionais",
              "sobre",
              "contato",
            ].includes(r),
          route,
        )
        await auth.locator('main[aria-busy="false"]').waitFor()
        // Read after the hashchange task also for pages absent from the main nav.
        await auth.evaluate(() => new Promise(requestAnimationFrame))
        const dimensions = await auth.evaluate(() => ({
          width: innerWidth,
          document: document.documentElement.scrollWidth,
          header: document.querySelector(".header-bar").getBoundingClientRect()
            .right,
          controls: document
            .querySelector(".header-actions")
            .getBoundingClientRect().right,
        }))
        check(
          dimensions.document <= width + 1,
          `${mode} ${route} ${width}px has no horizontal overflow: ${JSON.stringify(dimensions)}`,
        )
        check(
          dimensions.controls <= width + 1,
          `${mode} ${route} ${width}px: header controls fit`,
        )
        check(
          (await theme(auth)) === mode,
          `${mode} persists on ${route} at ${width}px`,
        )
      }
    }
  }
  await auth.setViewportSize({ width: 320, height: 740 })
  await ready(auth, "site/", "cuidados")
  await setTheme(auth, "dark")
  await auth.getByRole("button", { name: "Menu", exact: true }).click()
  check(
    await auth.getByRole("navigation", { name: "Navegação móvel" }).isVisible(),
    "Mobile menu opens in dark mode",
  )
  await auth
    .getByRole("navigation", { name: "Navegação móvel" })
    .getByRole("button", { name: "Sobre", exact: true })
    .click()
  check(
    (await auth
      .getByRole("button", { name: "Menu", exact: true })
      .getAttribute("aria-expanded")) === "false",
    "Mobile navigation closes after selection",
  )
  await auth.getByRole("button", { name: "Conta", exact: true }).click()
  check(
    await auth.getByRole("button", { name: "Sair", exact: true }).isVisible(),
    "Account menu works in dark mode",
  )
  await ready(auth, "site/", "cadastro")
  await auth.getByLabel("Senha", { exact: true }).fill("SenhaDeTeste123")
  await auth
    .getByLabel("Confirmar senha", { exact: true })
    .fill("OutraSenha123")
  await setTheme(auth, "light")
  await setTheme(auth, "dark")
  check(
    (await auth
      .getByLabel("Confirmar senha", { exact: true })
      .getAttribute("aria-invalid")) === "true",
    "Changing theme preserves password validation",
  )
  check(
    await auth
      .getByText("As senhas não coincidem.", { exact: true })
      .isVisible(),
    "Validation message remains visible",
  )
  await auth.getByRole("button", { name: "Menu", exact: true }).click()
  check(
    (await auth
      .getByRole("button", { name: "Usar tema do sistema", exact: true })
      .count()) === 0,
    "System button removed from mobile menu",
  )
  for (const entry of [
    "PROJETO_INTEGRADOR/",
    "PROJETO_INTEGRADOR/site/",
    "dist/",
  ]) {
    await ready(auth, entry, "cuidados")
    await setTheme(auth, "light")
    await setTheme(auth, "dark")
    check(
      (await auth
        .locator("body")
        .evaluate((e) => getComputedStyle(e).backgroundColor)) ===
        "rgb(21, 18, 27)",
      `${entry}: dark colors load under project directory`,
    )
    check(
      (await auth
        .getByRole("button", { name: "Usar tema do sistema", exact: true })
        .count()) === 0,
      `${entry}: no system button`,
    )
  }
  check(errors.length === 0, `No JavaScript errors: ${errors.join(", ")}`)
  console.log(
    `OK: ${checks} checks — themes, storage, first paint, forms, modal, simulator and responsive pages. API mocked; database untouched.`,
  )
} finally {
  await browser?.close()
  server.close()
}
