import { html, attr } from "../lib/dom.js"
import { Plus, Bookmark, Droplets, Heart, ArrowRight } from "../lib/icons.js"
import { CutPhoto } from "../components/HairPreview.js"
import { Badge, Button, Eyebrow } from "../components/ui.js"
import { CUTS, colorName, cutName } from "../lib/data.js"
import { go, appState } from "../lib/store.js"
export default function Dashboard() {
  const { user, looks, hair, setHair, setCompare } = appState()
  const name = user?.name ?? "visitante"
  const cards = [
    {
      t: "Novo visual",
      d: "Abra o simulador 2D",
      i: Plus,
      to: "simulador",
      dark: true,
    },
    {
      t: "Meus estilos",
      d: `${looks.length} salvos`,
      i: Bookmark,
      to: "perfil",
    },
    {
      t: "Cuidados capilares",
      d: "Rotina e produtos",
      i: Droplets,
      to: "cuidados",
    },
    {
      t: "Favoritos",
      d: `${looks.filter((l) => l.favorite).length} favoritos`,
      i: Heart,
      to: "perfil?aba=favoritos",
    },
  ]
  return html`<div class="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
      ${Eyebrow({ children: html`Dashboard` })}
      <h1 class="mt-3 font-display text-4xl font-semibold tracking-[-0.035em] md:text-6xl">Olá, ${name}!</h1>
      <p class="mt-3 text-xl text-ink/55">Qual estilo você quer experimentar hoje?</p>

      <div class="dashboard-actions mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        ${cards.map(
          (
            c,
          ) => html`<button${attr("data-key", c.t)}${attr("onClick", () => go(c.to))}${attr("class", `group flex aspect-[4/3] flex-col justify-between rounded-3xl p-5 text-left transition hover:-translate-y-1 ${c.dark ? "bg-violet text-white" : "border border-ink/10 bg-white"}`)}>
            <span${attr("class", `grid size-11 place-items-center rounded-full ${c.dark ? "bg-white/20" : "bg-lilac-soft text-violet"}`)}>${c.i({ size: 20 })}</span>
            <div>
              <div class="font-display text-xl font-semibold tracking-tight">${c.t}</div>
              <div${attr("class", `text-sm ${c.dark ? "text-white/75" : "text-ink/50"}`)}>${c.d}</div>
            </div>
          </button>`,
        )}
      </div>

      <section class="mt-16">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <h2 class="font-display text-2xl font-semibold tracking-tight md:text-3xl">Continue de onde parou</h2>
          <button${attr("onClick", () => go("perfil?aba=historico"))} class="text-sm font-medium text-violet hover:underline">Ver histórico</button>
        </div>
        ${!looks.length && html`<p class="mt-4 text-sm text-ink/60">Os visuais que você salvar no simulador aparecerão aqui.</p>`}
        <div class="mt-6 flex gap-4 overflow-x-auto pb-2">
          ${looks.slice(0, 5).map(
            (l) => html`<button${attr("data-key", l.id)}${attr(
              "onClick",
              () => {
                if (l.pair) {
                  setCompare(l.pair)
                  go("comparar")
                  return
                }
                setHair(l.hair)
                go("simulador")
              },
            )} class="group w-48 shrink-0 text-left">
              <div class="overflow-hidden rounded-3xl bg-gradient-to-b from-lilac-soft to-mist">
                ${CutPhoto({ cut: l.hair.cut, className: "aspect-[5/6] w-full object-cover transition group-hover:scale-105" })}
              </div>
              <div class="mt-3 font-medium">${l.name}</div>
              <div class="text-xs text-ink/50">${cutName(l.hair.cut)} · ${colorName(l.hair.color)} · ${l.date}</div>
            </button>`,
          )}
        </div>
      </section>

      <section class="mt-16 overflow-hidden rounded-[2rem] bg-ink p-8 text-white md:p-12">
        <div class="grid items-center gap-8 lg:grid-cols-[1fr_1.3fr]">
          <div>
            ${Badge({ tone: "light", children: html`Em destaque` })}
            <h2 class="mt-5 font-display text-3xl font-semibold leading-tight tracking-[-0.03em] md:text-5xl">Explore novas possibilidades</h2>
            <p class="mt-4 text-white/60">Escolha um corte para abrir sua referência no simulador.</p>
            ${Button({ className: "mt-7", variant: "light", iconRight: ArrowRight({ size: 16 }), onClick: () => go("estilos"), children: html`Explorar estilos` })}
          </div>
          <div class="dashboard-feature-cuts grid grid-cols-3 gap-3">
            ${[CUTS[3], CUTS[2], CUTS[1]].map(
              (c) => html`<button${attr("data-key", c.id)}${attr(
                "onClick",
                () => {
                  setHair({ ...hair, cut: c.id, length: c.length })
                  go("simulador")
                },
              )} class="overflow-hidden rounded-2xl bg-graphite text-left transition hover:bg-white/10">
                ${CutPhoto({ cut: c.id, className: "aspect-[5/6] w-full object-cover" })}
                <div class="px-3 pb-3 text-sm font-medium">${c.name}</div>
              </button>`,
            )}
          </div>
        </div>
      </section>
    </div>`
}
