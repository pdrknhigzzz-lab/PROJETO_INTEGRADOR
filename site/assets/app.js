import { html, attr, renderInto, resetActions, runAction } from "./lib/dom.js"
import { resetPage, appState, go } from "./lib/store.js"
import { Footer, Header } from "./components/Shell.js?v=20261201-2"
import Landing from "./pages/Landing.js"
import Simulator from "./pages/Simulator.js"
import Face from "./pages/Face.js"
import Explore from "./pages/Explore.js"
import Care from "./pages/Care.js"
import Profile from "./pages/Profile.js"
import Auth from "./pages/Auth.js"
import Dashboard from "./pages/Dashboard.js"
import System from "./pages/System.js"
import Looks from "./pages/Looks.js"
import Pro from "./pages/Pro.js"
import Contact from "./pages/Contact.js"
import Compare from "./pages/Compare.js"
import About from "./pages/About.js"
import { isDarkTheme } from "./lib/theme.js"

const root = document.getElementById("root")
const pages = {
  inicio: Landing,
  simulador: Simulator,
  rosto: Face,
  estilos: Explore,
  cuidados: Care,
  visuais: Looks,
  perfil: Profile,
  entrar: () => Auth({ mode: "entrar" }),
  cadastro: () => Auth({ mode: "cadastro" }),
  recuperar: () => Auth({ mode: "recuperar" }),
  redefinir: () => Auth({ mode: "redefinir" }),
  dashboard: Dashboard,
  sistema: System,
  profissionais: Pro,
  contato: Contact,
  comparar: Compare,
  sobre: About,
}

const titles = {
  inicio: "Início",
  simulador: "Simulador 2D",
  rosto: "Perfil capilar",
  estilos: "Catálogo de estilos",
  perfil: "Meu perfil",
  entrar: "Entrar",
  cadastro: "Cadastro",
  recuperar: "Recuperar senha",
  redefinir: "Redefinir senha",
  dashboard: "Painel",
  sistema: "Sistema de design",
  cuidados: "Cuidados",
  visuais: "Visuais salvos",
  profissionais: "Para profissionais",
  contato: "Contato",
  comparar: "Comparar visuais",
  sobre: "Sobre",
}
let currentRoute
let modalTrigger

function render() {
  const requested =
    window.location.hash.replace(/^#\/?/, "").split("?")[0] ||
    root.dataset.initialPage
  const route = Object.hasOwn(pages, requested) ? requested : "inicio"
  const locationKey = location.hash || route
  const changed = currentRoute !== locationKey
  const initial = currentRoute === undefined
  const previousDialog = root.querySelector("[role=dialog]")
  const previousFocus = document.activeElement
  if (changed) {
    resetPage()
    currentRoute = locationKey
    document.title = titles[route] + " · Hairstyle"
  }

  const state = appState()
  if (
    state.ready &&
    !state.user &&
    ["perfil", "visuais", "dashboard"].includes(route)
  ) {
    go("entrar?proxima=" + encodeURIComponent(route))
    return
  }
  resetActions()
  renderInto(
    root,
    html`
    <div class="min-h-screen bg-white">
      <button class="skip-content"${attr("onClick", () => root.querySelector("main")?.focus())}>Pular para o conteúdo</button>
      ${Header({ route, dark: isDarkTheme() || route === "inicio" || route === "profissionais" })}
      <main tabindex="-1"${attr("aria-busy", state.busy || !state.ready)}>
        ${
          state.error &&
          html`<div data-key="service-error" class="service-message service-error" role="alert">${state.error}<button type="button" aria-label="Fechar mensagem"${attr(
            "onClick",
            () => {
              state.error = ""
            },
          )}>×</button></div>`
        }
        ${
          state.notice &&
          html`<div data-key="service-notice" class="service-message" role="status">${state.notice}<button type="button" aria-label="Fechar mensagem"${attr(
            "onClick",
            () => {
              state.notice = ""
            },
          )}>×</button></div>`
        }
        <div data-key="page-content">${
          state.ready
            ? pages[route]()
            : html`<p class="service-message" role="status">Carregando sua sessão…</p>`
        }</div>
      </main>
      ${state.busy && html`<div class="service-pending" role="status">Aguarde, salvando informações…</div>`}
      ${!["simulador", "entrar", "cadastro", "recuperar", "redefinir"].includes(route) && Footer()}
    </div>
  `,
    changed,
  )

  if (changed && !initial) {
    window.scrollTo({ top: 0, behavior: "instant" })
    root.querySelector("main")?.focus({ preventScroll: true })
  }
  const dialog = root.querySelector("[role=dialog]")
  if (dialog && (!previousDialog || !dialog.contains(document.activeElement))) {
    if (!previousDialog) modalTrigger = previousFocus
    const focusTarget =
      dialog.querySelector("[autofocus]") ?? dialog.querySelector("button")
    focusTarget?.focus({ preventScroll: true })
  } else if (!dialog && previousDialog) {
    if (!changed && modalTrigger?.isConnected)
      modalTrigger.focus({ preventScroll: true })
    modalTrigger = null
  }
}

for (const type of ["click", "input", "submit"]) {
  root.addEventListener(type, async (event) => {
    if (appState().busy) {
      event.preventDefault()
      return
    }
    const target = event.target.closest(`[data-action-${type}]`)
    try {
      const result = runAction(target, type, event)
      if (!result) return
      if (result && typeof result.then === "function") {
        appState().busy = true
        appState().error = ""
        appState().notice = ""
        render()
        await result
      }
    } catch (error) {
      if (error.status === 401 && appState().user) appState().clearSession()
      appState().error =
        error.message || "Não foi possível concluir a operação."
    } finally {
      appState().busy = false
      render()
    }
  })
}

document.addEventListener("keydown", (event) => {
  if (appState().busy) {
    event.preventDefault()
    return
  }
  const activeTab = event.target.closest('[role="tab"]')
  if (
    activeTab &&
    ["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
  ) {
    const tabs = [...activeTab.parentElement.querySelectorAll('[role="tab"]')]
    const index = tabs.indexOf(activeTab)
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? tabs.length - 1
          : (index + (event.key === "ArrowLeft" ? -1 : 1) + tabs.length) %
            tabs.length
    event.preventDefault()
    tabs[next].click()
    tabs[next].focus()
    return
  }
  const dialog = root.querySelector("[role=dialog]")
  if (!dialog) return
  if (event.key === "Escape" && runAction(dialog, "close")) {
    event.preventDefault()
    render()
  }
  if (event.key !== "Tab") return
  const focusable = [
    ...dialog.querySelectorAll(
      "button:not(:disabled), input:not(:disabled), a[href], textarea:not(:disabled)",
    ),
  ]
  const edge = event.shiftKey ? focusable.at(0) : focusable.at(-1)
  if (document.activeElement === edge) {
    event.preventDefault()
    ;(event.shiftKey ? focusable.at(-1) : focusable.at(0))?.focus()
  }
})

window.addEventListener("hashchange", () => {
  appState().error = ""
  appState().notice = ""
  render()
})
window.addEventListener("hairstyle:themechange", render)
render()
appState().initialize().then(render)
