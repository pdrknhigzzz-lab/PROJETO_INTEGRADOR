import { html, attr } from "../lib/dom.js"
import { pageValue, pageSetter } from "../lib/store.js"
import { Menu, X } from "../lib/icons.js"
import { Button, Logo, cx } from "./ui.js"
import { go } from "../lib/store.js"

const NAV = [
  ["inicio", "Início"],
  ["estilos", "Estilos"],
  ["cuidados", "Cuidados"],
  ["profissionais", "Para profissionais"],
  ["sobre", "Sobre"],
  ["contato", "Contato"],
]

export function Header({ route, dark }) {
  const open = pageValue("open", false)
  const setOpen = pageSetter("open")
  const nav = (r) => {
    setOpen(false)
    go(r)
  }
  return html`<header${attr("class", cx("sticky top-0 z-50 border-b backdrop-blur-xl", dark ? "border-white/8 bg-ink/80 text-white" : "border-ink/8 bg-white/85 text-ink"))}>
      <div class="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-6 px-5 md:px-8">
        <button${attr("onClick", () => nav("inicio"))} aria-label="Hairstyle — início">
          ${Logo({ tone: dark ? "light" : "dark", size: 21 })}
        </button>
        <nav class="hidden items-center gap-1 lg:flex" aria-label="Principal">
          ${NAV.map(([id, label]) => html`<button${attr("data-key", id)}${attr("onClick", () => nav(id))}${attr("class", cx("rounded-full px-3.5 py-2 text-[14px] transition", route === id ? (dark ? "bg-white/10 text-white" : "bg-ink/6 text-ink") : dark ? "text-white/65 hover:text-white" : "text-ink/60 hover:text-ink"))}>${label}</button>`)}
        </nav>
        <div class="flex items-center gap-2">
          ${Button({ size: "sm", onClick: () => nav("contato"), className: "hidden sm:inline-flex", children: html`Fale com um especialista` })}
          <button${attr("class", cx("grid size-10 place-items-center rounded-full lg:hidden", dark ? "hover:bg-white/10" : "hover:bg-ink/5"))} aria-label="Menu"${attr("onClick", () => setOpen(!open))}>
            ${open ? X({ size: 20 }) : Menu({ size: 20 })}
          </button>
        </div>
      </div>
      ${open && html`<div${attr("class", cx("border-t px-5 pb-6 pt-3 lg:hidden", dark ? "border-white/8 bg-ink" : "border-ink/8 bg-white"))}>
        ${NAV.map(([id, label]) => html`<button${attr("data-key", id)}${attr("onClick", () => nav(id))} class="block w-full border-b border-current/10 py-3.5 text-left font-display text-xl font-medium tracking-tight">${label}</button>`)}
        <div class="mt-5">${Button({ className: "w-full", onClick: () => nav("contato"), children: html`Fale com um especialista` })}</div>
      </div>`}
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
          <p class="mt-5 max-w-xs font-display text-2xl leading-tight tracking-tight text-white/90">Cuidado, orientação e inspiração para o seu cabelo.</p>
        </div>
        <div>
          <div class="font-mono text-xs uppercase tracking-[0.18em] text-lilac">Navegação</div>
          <ul class="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-[15px] text-white/70">
            ${links.map(([id, label]) => html`<li${attr("data-key", id)}><button${attr("onClick", () => go(id))} class="hover:text-white">${label}</button></li>`)}
          </ul>
        </div>
        <div>
          <div class="font-mono text-xs uppercase tracking-[0.18em] text-lilac">Atendimento</div>
          <p class="mt-5 text-sm leading-relaxed text-white/60">Quer conversar sobre seu cabelo ou conhecer nossos serviços? Entre em contato com a equipe Hairstyle.</p>
          ${Button({ className: "mt-4", variant: "light", onClick: () => go("contato"), children: html`Fale conosco` })}
        </div>
      </div>
      <div class="border-t border-white/10">
        <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-white/45 md:px-8">
          <span>© 2026 Hairstyle. Todos os direitos reservados.</span>
          <a href="#/contato" class="hover:text-white">Contato e informações</a>
        </div>
      </div>
    </footer>`
}
