import { html, attr } from "../lib/dom.js"
import { pageValue, pageSetter } from "../lib/store.js"
import { Menu, X, LayoutGrid, User, LogOut, Moon, Sun } from "../lib/icons.js"
import { isDarkTheme, setTheme, themePreference } from "../lib/theme.js"
import { Avatar, Button, Logo, cx } from "./ui.js"
import { go, appState } from "../lib/store.js"

const NAV = [
  ["inicio", "Início"],
  ["estilos", "Estilos"],
  ["simulador", "Simulador"],
  ["cuidados", "Cuidados"],
  ["profissionais", "Para profissionais"],
  ["sobre", "Sobre"],
  ["contato", "Contato"],
]

function ThemeSystemButton({ mobile = false } = {}) {
  return html`<button type="button"${attr("class", cx("theme-system", mobile && "theme-system-mobile"))} aria-label="Usar tema do sistema"${attr("aria-pressed", themePreference() === "system")}${attr("title", themePreference() === "system" ? "Seguindo o tema do sistema" : "Usar tema do sistema")}${attr("onClick", () => setTheme("system"))}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"></rect><path d="M8 21h8M12 17v4"></path></svg>
    ${mobile && html`<span>Tema do sistema</span>`}
  </button>`
}

export function Header({ route, dark }) {
  const open = pageValue("open", false)
  const setOpen = pageSetter("open")
  const menu = pageValue("menu", false)
  const setMenu = pageSetter("menu")
  const { user, logout } = appState()
  const nav = (r) => {
    setOpen(false)
    setMenu(false)
    go(r)
  }
  return html`<header${attr("class", cx("site-header sticky top-0 z-50 border-b backdrop-blur-xl", dark ? "border-white/8 bg-ink/80 text-white" : "border-ink/8 bg-white/85 text-ink"))}>
      <div class="header-bar mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-6 px-5 md:px-8">
        <button${attr("onClick", () => nav("inicio"))} aria-label="Hairstyle — início">
          ${Logo({ tone: dark ? "light" : "dark", size: 21 })}
        </button>
        <nav class="desktop-nav items-center gap-1" aria-label="Principal">
          ${NAV.map(
            ([
              id,
              l,
            ]) => html`<button${attr("data-key", id)}${attr("aria-current", route === id ? "page" : null)}${attr("onClick", () => nav(id))}${attr("class", cx("rounded-full px-3.5 py-2 text-[14px] transition", route === id ? (dark ? "bg-white/10 text-white" : "bg-ink/6 text-ink") : dark ? "text-white/65 hover:text-white" : "text-ink/60 hover:text-ink"))}>
              ${l}
            </button>`,
          )}
        </nav>
        <div class="header-actions flex items-center gap-2">
          <div class="theme-controls" role="group" aria-label="Aparência">
            <button type="button" class="theme-toggle" aria-label="Modo escuro"${attr("aria-pressed", isDarkTheme())}${attr("title", isDarkTheme() ? "Ativar modo claro" : "Ativar modo escuro")}${attr("onClick", () => setTheme(isDarkTheme() ? "light" : "dark"))}>
              ${isDarkTheme() ? Sun({ size: 19 }) : Moon({ size: 19 })}
            </button>
            ${ThemeSystemButton()}
          </div>
          ${
            user
              ? html`<div class="relative">
              <button${attr("onClick", () => {
                setMenu(!menu)
                setOpen(false)
              })} aria-label="Conta"${attr("aria-expanded", menu)} class="account-toggle flex items-center gap-2 rounded-full p-1 pr-3 hover:bg-ink/5">
                ${Avatar({ name: user.name, size: 34 })}
                <span class="account-name hidden text-sm font-medium sm:block">${user.name}</span>
              </button>
              ${
                menu &&
                html`<div class="absolute right-0 top-12 w-52 rounded-2xl border border-ink/10 bg-white p-2 text-ink shadow-xl">
                  <button${attr("onClick", () => nav("dashboard"))} class="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm hover:bg-mist">${LayoutGrid({ size: 16 })}Dashboard</button>
                  <button${attr("onClick", () => nav("perfil"))} class="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm hover:bg-mist">${User({ size: 16 })}Meu perfil</button>
                  <button${attr("onClick", async () => {
                    await logout()
                    nav("inicio")
                  })} class="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm hover:bg-mist">${LogOut({ size: 16 })}Sair</button>
                </div>`
              }
            </div>`
              : html`
              <button${attr("onClick", () => nav("entrar"))}${attr("class", cx("hidden rounded-full px-4 py-2 text-sm font-medium sm:block", dark ? "text-white/80 hover:text-white" : "text-ink/75 hover:text-ink"))}>Entrar</button>
              ${Button({ size: "sm", onClick: () => nav("simulador"), className: "header-contact", children: html`Experimentar agora` })}
            `
          }
          <button${attr("class", cx("mobile-menu-toggle size-10 place-items-center rounded-full", dark ? "hover:bg-white/10" : "hover:bg-ink/5"))} aria-label="Menu" aria-controls="mobile-navigation"${attr("aria-expanded", open)}${attr(
            "onClick",
            () => {
              setOpen(!open)
              setMenu(false)
            },
          )}>
            ${open ? X({ size: 20 }) : Menu({ size: 20 })}
          </button>
        </div>
      </div>
      ${
        open &&
        html`<nav id="mobile-navigation" aria-label="Navegação móvel"${attr("class", cx("mobile-navigation border-t px-5 pb-6 pt-3", dark ? "border-white/8 bg-ink" : "border-ink/8 bg-white"))}>
          ${NAV.map(([id, l]) => html`<button${attr("data-key", id)}${attr("aria-current", route === id ? "page" : null)}${attr("onClick", () => nav(id))} class="block w-full border-b border-current/10 py-3.5 text-left font-display text-xl font-medium tracking-tight">${l}</button>`)}
          <div class="action-row mt-5">
            ${!user && Button({ variant: dark ? "outline-light" : "outline", className: "flex-1", onClick: () => nav("entrar"), children: html`Entrar` })}
            ${Button({ className: "flex-1", onClick: () => nav("simulador"), children: html`Experimentar agora` })}
          </div>
          ${ThemeSystemButton({ mobile: true })}
        </nav>`
      }
    </header>`
}

export function Footer() {
  const links = [
    ["inicio", "Início"],
    ["estilos", "Estilos"],
    ["cuidados", "Cuidados"],
    ["profissionais", "Profissionais"],
    ["sobre", "Sobre"],
    ["contato", "Contato"],
  ]
  return html`<footer class="bg-ink text-white">
      <div class="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:px-8">
        <div>
          ${Logo({ tone: "light", size: 26 })}
          <p class="mt-5 max-w-xs font-display text-2xl leading-tight tracking-tight text-white/90">Seu cabelo.<br>Suas possibilidades.</p>
        </div>
        <div>
          <div class="font-mono text-xs uppercase tracking-[0.18em] text-lilac">Navegação</div>
          <ul class="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-[15px] text-white/70">
            ${links.map(([id, label]) => html`<li${attr("data-key", id)}><button${attr("onClick", () => go(id))} class="hover:text-white">${label}</button></li>`)}
          </ul>
        </div>
        <div>
          <div class="font-mono text-xs uppercase tracking-[0.18em] text-lilac">Meu estúdio</div>
          <div class="footer-studio"><a href="#/rosto">Perfil capilar</a><a href="#/comparar">Comparar visuais</a><a href="#/visuais">Visuais salvos</a></div>
        </div>
      </div>
      <div class="border-t border-white/10">
        <div class="mx-auto max-w-7xl px-5 py-6 text-sm text-white/65 md:px-8">Hairstyle · Projeto Integrador</div>
      </div>
    </footer>`
}
