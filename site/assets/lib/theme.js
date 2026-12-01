// Keep this key and resolution in sync with the early bootstrap in both HTML entries.
const STORAGE_KEY = "hairstyle-theme"
const validPreference = (value) => value === "light" || value === "dark"
const system = window.matchMedia?.("(prefers-color-scheme: dark)")
let preference = "system"
try {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (validPreference(saved)) preference = saved
} catch {
  // Theme controls still work when browser storage is unavailable.
}

export const themePreference = () => preference
export const isDarkTheme = () =>
  document.documentElement.dataset.theme === "dark"

function applyTheme() {
  const dark =
    preference === "system" ? Boolean(system?.matches) : preference === "dark"
  const theme = dark ? "dark" : "light"
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", dark ? "#15121b" : "#ffffff")
  window.dispatchEvent(new Event("hairstyle:themechange"))
}

export function setTheme(value) {
  preference = validPreference(value) ? value : "system"
  try {
    if (preference === "system") localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, preference)
  } catch {
    // Preserve the in-memory choice even if persisting it fails.
  }
  applyTheme()
}

const onSystemChange = () => {
  if (preference === "system") applyTheme()
}
if (system?.addEventListener) system.addEventListener("change", onSystemChange)
else system?.addListener?.(onSystemChange)

window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return
  try {
    if (event.storageArea && event.storageArea !== localStorage) return
  } catch {
    return
  }
  preference = validPreference(event.newValue) ? event.newValue : "system"
  applyTheme()
})

applyTheme()
