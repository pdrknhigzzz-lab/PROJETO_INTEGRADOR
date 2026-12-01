import { DeleteLookButton, DeleteLookDialog } from "../components/LookDelete.js"
import { html, attr } from "../lib/dom.js"
import { pageValue, pageSetter } from "../lib/store.js"
import { Pencil, Check, Clock, Heart, Droplets } from "../lib/icons.js"
import { CutPhoto } from "../components/HairPreview.js"
import {
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  Field,
  Tabs,
} from "../components/ui.js"
import {
  TEXTURES,
  FACES,
  LENGTHS,
  colorName,
  cutName,
  faceName,
  textureName,
} from "../lib/data.js"
import { go, appState } from "../lib/store.js"
export default function Profile() {
  const {
    profile,
    updateProfile,
    hair,
    looks,
    setHair,
    setCompare,
    toggleFavorite,
  } = appState()
  const tab = pageValue(
    "tab",
    ["favoritos", "historico"].includes(location.hash.split("?aba=")[1])
      ? location.hash.split("?aba=")[1]
      : "salvos",
  )
  const setTab = pageSetter("tab")
  const edit = pageValue("edit", false)
  const setEdit = pageSetter("edit")
  const name = pageValue("name", profile.name)
  const setName = pageSetter("name")
  const email = pageValue("email", profile.email)
  const setEmail = pageSetter("email")
  const prefs = pageValue("prefs", profile.prefs)
  const setPrefs = pageSetter("prefs")
  const texture = pageValue("profileTexture", profile.texture)
  const face = pageValue("profileFace", profile.face)
  const length = pageValue("profileLength", profile.length)
  const changePassword = pageValue("changePassword", false)
  const allPrefs = [
    "Cores naturais",
    "Tons fantasia",
    "Baixa manutenção",
    "Cabelo longo",
    "Corte curto",
  ]
  const open = (look) => {
    if (look.pair) {
      setCompare(look.pair)
      go("comparar")
      return
    }
    setHair(look.hair)
    go("simulador")
  }
  return html`<div class="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
      <div class="grid gap-8 lg:grid-cols-[360px_1fr]">
        <aside class="space-y-5 lg:sticky lg:top-24 lg:self-start">
          ${Card({
            children: html`
            <div class="flex items-center gap-4">
              ${Avatar({ name: name, size: 64 })}
              <div class="min-w-0">
                <h1 class="truncate font-display text-2xl font-semibold tracking-tight">${name}</h1>
                <p class="truncate text-sm text-ink/55">${email}</p>
              </div>
            </div>
            ${
              edit
                ? html`<form class="mt-6 space-y-4"${attr(
                    "onSubmit",
                    async (e) => {
                      e.preventDefault()
                      await updateProfile({
                        name: name.trim(),
                        email: email.trim(),
                        prefs,
                        texture,
                        face,
                        length,
                        currentPassword: new FormData(e.target).get(
                          "currentPassword",
                        ),
                      })
                      setEdit(false)
                    },
                  )}>
                ${Field({ label: "Nome", name: "name", minLength: 2, maxLength: 100, required: true, pattern: ".*\\S.*", value: name, onChange: (e) => setName(e.target.value) })}
                ${Field({ label: "E-mail", name: "email", required: true, maxLength: 150, type: "email", value: email, onChange: (e) => setEmail(e.target.value) })}
                ${Field({ label: "Senha atual", name: "currentPassword", type: "password", autocomplete: "current-password", placeholder: "Necessária para alterar o e-mail", hint: "Preencha se estiver mudando o e-mail." })}
                <div>
                  <div class="mb-2 text-sm font-medium text-ink/80">Tipo de cabelo</div>
                  <div class="flex flex-wrap gap-2">${TEXTURES.map((t) => Chip({ selected: texture === t.id, onClick: () => pageSetter("profileTexture")(t.id), children: html`${t.name}` }))}</div>
                </div>
                <div><div class="mb-2 text-sm font-medium text-ink/80">Formato do rosto</div><div class="flex flex-wrap gap-2">${FACES.map((f) => Chip({ selected: face === f.id, onClick: () => pageSetter("profileFace")(f.id), children: html`${f.name}` }))}</div></div>
                <div><div class="mb-2 text-sm font-medium text-ink/80">Comprimento</div><div class="flex flex-wrap gap-2">${LENGTHS.map((label, i) => Chip({ selected: length === i, onClick: () => pageSetter("profileLength")(i), children: html`${label}` }))}</div></div>
                <div>
                  <div class="mb-2 text-sm font-medium text-ink/80">Preferências</div>
                  <div class="flex flex-wrap gap-2">${allPrefs.map((p) => Chip({ selected: prefs.includes(p), onClick: () => setPrefs((s) => (s.includes(p) ? s.filter((x) => x !== p) : [...s, p])), children: html`${p}` }))}</div>
                </div>
                ${Button({ className: "w-full", icon: Check({ size: 16 }), type: "submit", children: html`Salvar alterações` })}
              </form>`
                : html`
                <dl class="mt-6 divide-y divide-ink/8 text-sm">
                  ${[
                    ["Senha", "••••••••••"],
                    ["Tipo de cabelo", textureName(profile.texture)],
                    ["Formato do rosto", faceName(profile.face)],
                    ["Comprimento", LENGTHS[profile.length]],
                  ].map(
                    ([k, v]) =>
                      html`<div${attr("data-key", k)} class="flex justify-between py-3"><dt class="text-ink/50">${k}</dt><dd class="font-medium">${v}</dd></div>`,
                  )}
                </dl>
                <div class="mt-4 flex flex-wrap gap-2">${prefs.map((p) => Badge({ tone: "soft", children: html`${p}` }))}</div>
                ${Button({ variant: "outline", className: "mt-6 w-full", icon: Pencil({ size: 15 }), onClick: () => setEdit(true), children: html`Editar perfil` })}
              `
            }
            ${Button({ variant: "outline", className: "mt-4 w-full", onClick: () => pageSetter("changePassword")(!changePassword), children: html`Alterar senha` })}
            ${
              changePassword &&
              html`<form class="mt-4 space-y-4"${attr("onSubmit", async (e) => {
                e.preventDefault()
                await appState().changePassword(
                  Object.fromEntries(new FormData(e.target)),
                )
                pageSetter("changePassword")(false)
              })}>
              ${Field({ label: "Senha atual", name: "currentPassword", type: "password", autocomplete: "current-password", required: true })}
              ${Field({ label: "Nova senha", name: "password", type: "password", autocomplete: "new-password", minLength: 8, maxLength: 72, required: true })}
              ${Field({ label: "Confirmar nova senha", name: "confirm", type: "password", autocomplete: "new-password", minLength: 8, maxLength: 72, required: true })}
              ${Button({ type: "submit", className: "w-full", children: html`Salvar nova senha` })}
            </form>`
            }
          `,
          })}
        </aside>

        <section aria-label="Estilos salvos e rotina capilar">
          ${Tabs({
            value: tab,
            onChange: setTab,
            items: [
              { id: "salvos", label: "Meus estilos salvos" },
              { id: "historico", label: "Histórico de simulações" },
              { id: "favoritos", label: "Favoritos" },
              { id: "rotina", label: "Minha rotina capilar" },
            ],
          })}

          ${
            (tab === "salvos" || tab === "favoritos") &&
            html`<div class="profile-looks mt-8 grid gap-4">
              ${(tab === "favoritos"
                ? looks.filter((l) => l.favorite)
                : looks
              ).map(
                (
                  l,
                ) => html`<article class="saved-card"${attr("data-key", l.id)}>
                  <button${attr("onClick", () => open(l))}>
                    ${html`<span${attr("class", l.pair ? "saved-pair" : "saved-photo")}>${(l.pair ?? [l.hair]).map((h) => CutPhoto({ cut: h.cut }))}</span>`}
                    <span class="saved-caption"><strong>${l.name}</strong><small>${cutName(l.hair.cut)} · ${colorName(l.hair.color)}</small></span>
                  </button>
                  <button class="favorite-toggle"${attr("aria-label", "Favorito: " + l.name)}${attr("aria-pressed", !!l.favorite)}${attr("onClick", () => toggleFavorite(l.id))}>${Heart({ size: 18 })}</button>
                  ${DeleteLookButton({ look: l })}
                </article>`,
              )}
            </div>`
          }

          ${tab === "salvos" && !looks.length && html`<div class="empty-looks">Você ainda não guardou um visual. <a href="#/simulador">Abrir simulador →</a></div>`}
          ${tab === "favoritos" && !looks.some((l) => l.favorite) && html`<p class="mt-4 text-sm text-ink/60">Toque no coração de um visual salvo para encontrá-lo aqui.</p>`}
          ${
            tab === "historico" &&
            html`<ol class="mt-8 divide-y divide-ink/8 rounded-3xl border border-ink/8 bg-white">
              ${looks.map(
                (l) => html`<li${attr("data-key", l.id)}>
                  <button${attr("onClick", () => open(l))} class="history-item flex w-full items-center gap-4 p-4 text-left hover:bg-mist">
                    ${CutPhoto({ cut: l.hair.cut, className: "size-16 shrink-0 rounded-2xl bg-lilac-soft object-cover" })}
                    <div class="history-description flex-1"><div class="font-medium">${l.name}</div><div class="text-sm text-ink/50">${cutName(l.hair.cut)} · ${textureName(l.hair.texture)} · ${colorName(l.hair.color)}</div></div>
                    <span class="history-date flex items-center gap-1.5 text-xs text-ink/45">${Clock({ size: 13 })}${l.date}</span>
                  </button>
                </li>`,
              )}
            </ol>`
          }

          ${
            tab === "rotina" &&
            html`<div class="mt-8 grid gap-4 md:grid-cols-2">
              ${[
                ["Lavagem", "2x por semana com shampoo Equilíbrio"],
                ["Hidratação", "Máscara profunda toda quarta"],
                ["Finalização", "Leave-in e óleo nas pontas"],
                ["Proteção", "Protetor térmico antes do calor"],
              ].map(([t, d]) =>
                Card({
                  children: html`${Droplets({ className: "text-violet", size: 20 })}<h3 class="mt-4 font-display text-xl font-semibold tracking-tight">${t}</h3><p class="mt-1 text-sm text-ink/60">${d}</p>`,
                }),
              )}
              ${Button({ className: "md:col-span-2", variant: "dark", onClick: () => go("cuidados"), children: html`Ajustar rotina em Cuidados` })}
            </div>`
          }
        </section>
      </div>
      ${DeleteLookDialog()}
    </div>`
}
