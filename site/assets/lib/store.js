import {
  CUTS,
  DEFAULT_HAIR,
  FACES,
  LENGTHS,
  SEED_LOOKS,
  STYLES,
  TEXTURES,
} from "./data.js"

const page = new Map()
const guestProfile = { name: "Visitante", email: "", prefs: [] }
let collection = "visitante"
const hasId = (items, id) => items.some((item) => item.id === id)
function validHair(hair) {
  return (
    hair &&
    hasId(CUTS, hair.cut) &&
    hasId(TEXTURES, hair.texture) &&
    hasId(STYLES, hair.style) &&
    hasId(FACES, hair.face) &&
    /^#[0-9a-f]{6}$/i.test(hair.color) &&
    Number.isInteger(hair.length) &&
    hair.length >= 0 &&
    hair.length < LENGTHS.length
  )
}

function storageKey() {
  return "hairstyle:looks:v1:" + collection
}
function loadLooks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey()))
    if (Array.isArray(saved))
      return saved.filter(
        (l) =>
          l &&
          typeof l.id === "string" &&
          typeof l.name === "string" &&
          validHair(l.hair) &&
          (!l.pair ||
            (Array.isArray(l.pair) &&
              l.pair.length === 2 &&
              l.pair.every(validHair))),
      )
  } catch {
    /* Storage can be disabled by the browser. */
  }
  return []
}
function storeLooks() {
  try {
    localStorage.setItem(storageKey(), JSON.stringify(app.looks))
    return true
  } catch {
    return false
  }
}

const app = {
  user: null,
  profile: guestProfile,
  hair: { ...DEFAULT_HAIR },
  looks: [],
  compare: [{ ...DEFAULT_HAIR }, { ...SEED_LOOKS[1].hair }],
  login: (name, email) => {
    collection = email.trim().toLowerCase()
    app.user = { name, email, prefs: [] }
    app.profile = app.user
    app.looks = loadLooks()
  },
  logout: () => {
    collection = "visitante"
    app.user = null
    app.profile = guestProfile
    app.looks = loadLooks()
  },
  updateProfile: (values) => {
    Object.assign(app.profile, values)
  },
  setHair: (value) => {
    app.hair = typeof value === "function" ? value(app.hair) : value
  },
  setCompare: (value) => {
    app.compare = value
  },
  toggleFavorite: (id) => {
    app.looks = app.looks.map((look) =>
      look.id === id ? { ...look, favorite: !look.favorite } : look,
    )
    storeLooks()
  },
  saveLook: (name, pair) => {
    const hair = pair ? pair[0] : app.hair
    app.looks = [
      {
        id:
          globalThis.crypto?.randomUUID?.() ??
          Date.now() + "-" + Math.random().toString(36).slice(2),
        name,
        date: new Intl.DateTimeFormat("pt-BR", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(new Date()),
        hair: { ...hair },
        ...(pair && { pair: pair.map((value) => ({ ...value })) }),
        favorite: false,
      },
      ...app.looks,
    ]
    return storeLooks()
  },
}
app.looks = loadLooks()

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
