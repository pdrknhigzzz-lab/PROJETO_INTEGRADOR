import { html, attr } from "../lib/dom.js"
import { pageValue, pageSetter, go, appState } from "../lib/store.js"
import {
  Bookmark,
  GitCompare,
  Scissors,
  Ruler,
  Palette,
  Waves,
  Shirt,
  ScanFace,
  Check,
} from "../lib/icons.js"
import { Badge, Button, Field, Modal, Tabs, cx } from "../components/ui.js"
import {
  COLORS,
  CUTS,
  LENGTHS,
  STYLES,
  TEXTURES,
  colorName,
  cutName,
  textureName,
} from "../lib/data.js"

const IMAGE_BASE = "/assets/images/simulator/"
const CUT_IMAGES = {
  curto: "curto.png",
  medio: "medio.png",
  longo: "longo.png",
  degrade: "degrade.png",
  repicado: "repicado.png",
  classico: "classico.png",
}

export default function Simulator() {
  const { hair, setHair, saveLook, setCompare, compare } = appState()
  const tab = pageValue("tab", "corte")
  const setTab = pageSetter("tab")
  const saveOpen = pageValue("saveOpen", false)
  const setSaveOpen = pageSetter("saveOpen")
  const name = pageValue("name", "Meu novo visual")
  const setName = pageSetter("name")
  const saved = pageValue("saved", false)
  const setSaved = pageSetter("saved")
  const set = (patch) => setHair((current) => ({ ...current, ...patch }))
  const image = IMAGE_BASE + (CUT_IMAGES[hair.cut] ?? CUT_IMAGES.repicado)
  const tabs = [
    { id: "corte", label: "Corte", icon: Scissors({ size: 15 }) },
    { id: "comprimento", label: "Comprimento", icon: Ruler({ size: 15 }) },
    { id: "cor", label: "Cor", icon: Palette({ size: 15 }) },
    { id: "textura", label: "Textura", icon: Waves({ size: 15 }) },
    { id: "estilo", label: "Penteado", icon: Shirt({ size: 15 }) },
  ]

  return html`<div class="sim2d-page flex min-h-[calc(100vh-68px)] flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_430px]">
    <section class="sim2d-preview relative flex min-h-[460px] flex-col overflow-hidden bg-ink px-5 py-6 text-white sm:px-8 lg:min-h-[calc(100vh-68px)]">
      <div class="pointer-events-none absolute inset-0 grain-grid opacity-70"></div>
      <div class="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div>
          ${Badge({ tone: "light", children: html`<span class="size-1.5 rounded-full bg-lilac"></span>Simulador 2D · referência fotográfica` })}
          <h1 class="mt-5 max-w-xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">Visualize referências para seu próximo estilo.</h1>
          <p class="mt-3 max-w-xl text-sm leading-6 text-white/60">Escolha um corte e organize as características do visual que deseja experimentar.</p>
        </div>
        <button${attr("onClick", () => go("rosto"))} class="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs text-white/80 transition hover:bg-white/10">
          ${ScanFace({ size: 15 })} Meu perfil
        </button>
      </div>

      <div class="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center py-8">
        <figure class="sim2d-photo-frame relative overflow-hidden rounded-[28px] border border-white/10 bg-white">
          <div class="absolute left-4 top-4 z-10 rounded-full border border-ink/10 bg-white/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.14em] text-ink/70 backdrop-blur">Referência: ${cutName(hair.cut)}</div>
          <img${attr("src", image)}${attr("alt", "Fotografia de referência para o corte " + cutName(hair.cut))} class="sim2d-photo mx-auto block w-full" />
          <figcaption class="border-t border-ink/8 bg-white px-5 py-3 text-xs leading-5 text-ink/55">
            Fotografia de inspiração. As opções escolhidas ficam registradas na ficha e não modificam a imagem.
          </figcaption>
        </figure>

        <div class="mt-5 flex flex-wrap gap-2">
          ${[cutName(hair.cut), LENGTHS[hair.length], colorName(hair.color), textureName(hair.texture), STYLES.find((style) => style.id === hair.style)?.name ?? "Solto"].map((item) => html`<span${attr("data-key", item)} class="rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-xs text-white/80">${item}</span>`)}
        </div>
        <div class="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs leading-5 text-white/55">
          <strong class="mb-1 block font-semibold text-lilac">Importante</strong>
          O simulador utiliza imagens de referência em 2D. Cor, textura e penteado são registrados como preferências, mas não são aplicados digitalmente à fotografia.
        </div>
      </div>
    </section>

    <aside class="flex min-h-[620px] min-w-0 flex-col border-l border-ink/8 bg-white">
      <div class="border-b border-ink/8 px-5 pt-5">
        <div class="flex items-center justify-between gap-3">
          <div>
            <p class="font-mono text-[10px] uppercase tracking-[.16em] text-violet">Personalização</p>
            <h2 class="mt-1 font-display text-2xl font-semibold tracking-tight">Monte sua referência</h2>
          </div>
          ${Badge({ tone: "soft", children: html`2D` })}
        </div>
        ${Tabs({ items: tabs, value: tab, onChange: setTab, className: "mt-4 -mx-3 px-2" })}
      </div>

      <div class="min-h-0 flex-1 overflow-y-auto px-5 py-5">
        ${tab === "corte" && html`<div class="grid grid-cols-2 gap-3">
          ${CUTS.map((cut) => html`<button${attr("onClick", () => set({ cut: cut.id, length: cut.length }))}${attr("aria-pressed", hair.cut === cut.id)}${attr("class", cx("rounded-2xl border p-4 text-left transition", hair.cut === cut.id ? "border-violet bg-violet/5 ring-2 ring-violet/10" : "border-ink/10 hover:border-ink/25"))}>
            <span class="flex items-center justify-between gap-2 text-sm font-semibold">${cut.name}${hair.cut === cut.id ? Check({ size: 15 }) : ""}</span>
            <span class="mt-1 block text-xs text-ink/50">${cut.desc}</span>
          </button>`)}
        </div>`}

        ${tab === "comprimento" && html`<div>
          <p class="text-sm leading-6 text-ink/55">Selecione o comprimento desejado para registrar na sua ficha.</p>
          <input type="range"${attr("min", 0)}${attr("max", 4)}${attr("step", 1)}${attr("value", hair.length)}${attr("onChange", (event) => set({ length: Number(event.target.value) }))} aria-label="Comprimento do cabelo" class="mt-7 w-full accent-violet">
          <div class="mt-2 grid grid-cols-5 gap-1 text-center font-mono text-[9px] uppercase text-ink/45">${LENGTHS.map((length, index) => html`<button${attr("onClick", () => set({ length: index }))}${attr("class", cx("rounded-lg px-1 py-2", hair.length === index ? "bg-violet/10 font-bold text-violet" : "hover:bg-ink/5"))}>${length}</button>`)}</div>
        </div>`}

        ${tab === "cor" && html`<div class="space-y-6">
          ${["Naturais", "Fantasia"].map((group) => html`<section>
            <h3 class="mb-3 font-mono text-[10px] uppercase tracking-[.16em] text-ink/45">${group}</h3>
            <div class="grid grid-cols-3 gap-3">
              ${COLORS.filter((color) => color.group === group).map((color) => {
                const selected = hair.color === color.hex
                return html`<button${attr("onClick", () => set({ color: color.hex }))}${attr("aria-pressed", selected)}${attr("class", cx("rounded-2xl border p-2 text-left transition", selected ? "border-violet ring-2 ring-violet/15" : "border-ink/10 hover:border-ink/25"))}>
                  <span class="relative block h-12 rounded-xl" ${attr("style", { background: color.hex })}>${selected ? html`<span class="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-white text-violet">${Check({ size: 12 })}</span>` : ""}</span>
                  <span class="mt-2 block text-[11px] font-medium">${color.name}</span>
                </button>`
              })}
            </div>
          </section>`)}
          <label class="flex items-center justify-between rounded-2xl border border-dashed border-ink/20 p-3 text-sm">
            Cor personalizada
            <input type="color"${attr("value", hair.color)}${attr("onChange", (event) => set({ color: event.target.value }))} class="h-9 w-14 cursor-pointer rounded-lg border-0 bg-transparent">
          </label>
        </div>`}

        ${tab === "textura" && html`<div class="grid grid-cols-2 gap-3">
          ${TEXTURES.map((texture) => html`<button${attr("onClick", () => set({ texture: texture.id }))}${attr("aria-pressed", hair.texture === texture.id)}${attr("class", cx("rounded-2xl border p-4 text-left transition", hair.texture === texture.id ? "border-violet bg-violet/5 ring-2 ring-violet/10" : "border-ink/10 hover:border-ink/25"))}>
            <span class="block text-sm font-semibold">${texture.name}</span><span class="mt-1 block text-xs text-ink/50">${texture.desc}</span>
          </button>`)}
        </div>`}

        ${tab === "estilo" && html`<div class="grid grid-cols-2 gap-3">
          ${STYLES.map((style) => html`<button${attr("onClick", () => set({ style: style.id }))}${attr("aria-pressed", hair.style === style.id)}${attr("class", cx("rounded-2xl border p-4 text-left transition", hair.style === style.id ? "border-violet bg-violet/5 ring-2 ring-violet/10" : "border-ink/10 hover:border-ink/25"))}>
            <span class="block text-sm font-semibold">${style.name}</span><span class="mt-1 block text-xs text-ink/50">${style.desc}</span>
          </button>`)}
        </div>`}
      </div>

      <div class="border-t border-ink/8 bg-white p-5">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink/55">
          <span>${cutName(hair.cut)} · ${LENGTHS[hair.length]} · ${textureName(hair.texture)}</span>
          <span class="flex items-center gap-1.5"><span class="size-3 rounded-full border border-ink/15" ${attr("style", { background: hair.color })}></span>${colorName(hair.color)}</span>
        </div>
        <div class="flex gap-2">
          ${Button({ className: "flex-1", icon: Bookmark({ size: 17 }), onClick: () => { setSaved(false); setSaveOpen(true) }, children: html`Salvar visual` })}
          ${Button({ variant: "outline", icon: GitCompare({ size: 17 }), onClick: () => { setCompare([{ ...hair }, compare[1]]); go("comparar") }, children: html`Comparar` })}
        </div>
      </div>
    </aside>

    ${Modal({
      open: saveOpen,
      onClose: () => setSaveOpen(false),
      title: saved ? "Visual salvo" : "Salvar visual",
      children: html`
        ${saved
          ? html`<div>
              <p class="text-sm text-ink/60">“${name}” foi adicionado aos seus estilos salvos.</p>
              <div class="mt-6 flex gap-2">
                ${Button({ className: "flex-1", onClick: () => go("perfil"), children: html`Ver meus estilos` })}
                ${Button({ variant: "outline", onClick: () => setSaveOpen(false), children: html`Continuar` })}
              </div>
            </div>`
          : html`<form${attr("onSubmit", (event) => { event.preventDefault(); saveLook(name); setSaved(true) })}>
              ${Field({ label: "Nome do visual", value: name, onChange: (event) => setName(event.target.value), autoFocus: true })}
              ${Button({ type: "submit", className: "mt-5 w-full", children: html`Salvar` })}
            </form>`}
      `,
    })}
  </div>`
}
