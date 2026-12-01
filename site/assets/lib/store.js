import { DEFAULT_HAIR, SEED_LOOKS } from "./data.js"
import { api } from "./api.js"

const page = new Map()
const guestProfile = () => ({
  name: "Visitante",
  email: "",
  prefs: [],
  face: "oval",
  texture: "ondulado",
  length: 2,
})
const formatLooks = (looks) =>
  looks.map((look) => ({
    ...look,
    date: new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(look.createdAt)),
  }))
function applySession(data, restoreHair = false) {
  app.user = data.user
  app.profile = data.profile ?? guestProfile()
  app.looks = formatLooks(data.looks ?? [])
  if (restoreHair && data.profile) {
    app.hair = {
      ...DEFAULT_HAIR,
      face: data.profile.face,
      texture: data.profile.texture,
      length: data.profile.length,
    }
    app.compare = [{ ...app.hair }, { ...SEED_LOOKS[1].hair }]
  }
}
function authenticated() {
  if (!app.user) {
    go("entrar")
    throw new Error("Entre na sua conta para salvar seus dados.")
  }
}
const app = {
  ready: false,
  busy: false,
  error: "",
  notice: "",
  user: null,
  profile: guestProfile(),
  hair: { ...DEFAULT_HAIR },
  looks: [],
  compare: [{ ...DEFAULT_HAIR }, { ...SEED_LOOKS[1].hair }],
  async initialize() {
    try {
      applySession(await api("session"), true)
    } catch (error) {
      app.error = error.message
    } finally {
      app.ready = true
    }
  },
  async login(data, register = false) {
    applySession(await api(register ? "register" : "login", data), true)
  },
  async logout() {
    applySession(await api("logout", {}))
    app.hair = { ...DEFAULT_HAIR }
    app.compare = [{ ...DEFAULT_HAIR }, { ...SEED_LOOKS[1].hair }]
    page.clear()
  },
  async updateProfile(values) {
    authenticated()
    applySession(await api("profile", { ...app.profile, ...values }))
    app.notice = "Perfil salvo com sucesso."
  },
  async changePassword(values) {
    authenticated()
    applySession(await api("password", values))
    app.notice = "Senha alterada com sucesso."
  },
  setHair(value) {
    app.hair = typeof value === "function" ? value(app.hair) : value
  },
  setCompare(value) {
    app.compare = value
  },
  async toggleFavorite(id) {
    authenticated()
    const look = app.looks.find((item) => item.id === id)
    if (!look) return
    const data = await api("favorite", { id, favorite: !look.favorite })
    app.looks = formatLooks(data.looks)
  },
  async deleteLook(id) {
    authenticated()
    const data = await api("delete-look", { id })
    app.looks = formatLooks(data.looks)
    app.notice = "Visual excluído."
  },
  async saveLook(name, pair) {
    authenticated()
    const data = await api("create-look", { name, items: pair ?? [app.hair] })
    app.looks = formatLooks(data.looks)
    return true
  },
  clearSession() {
    applySession({ user: null, looks: [] })
    app.hair = { ...DEFAULT_HAIR }
    app.compare = [{ ...DEFAULT_HAIR }, { ...SEED_LOOKS[1].hair }]
    page.clear()
  },
}

export const appState = () => app
export const resetPage = () => page.clear()
export function pageValue(key, initial) {
  if (!page.has(key)) page.set(key, initial)
  return page.get(key)
}
export const pageSetter = (key) => (value) => {
  page.set(key, typeof value === "function" ? value(page.get(key)) : value)
}
export function go(route) {
  window.location.hash = "/" + route
  window.scrollTo({ top: 0 })
}
