import { html, attr } from "../lib/dom.js"
import { pageValue, pageSetter, go, appState } from "../lib/store.js"
import { PageHead, Tabs } from "../components/ui.js"
import { CutPhoto, HairSketch } from "../components/HairPreview.js"
import {
  COLORS,
  CUTS,
  LENGTHS,
  LENGTH_PHOTOS,
  STYLES,
  TEXTURES,
} from "../lib/data.js"
import { ArrowUpRight } from "../lib/icons.js"

const categories = [
  { id: "corte", label: "Cortes", items: CUTS },
  { id: "cor", label: "Cores", items: COLORS },
  {
    id: "comprimento",
    label: "Comprimentos",
    items: LENGTHS.map((name, length) => ({ name, length })),
  },
  { id: "textura", label: "Texturas", items: TEXTURES },
  { id: "estilo", label: "Penteados", items: STYLES },
]
function options(category, item) {
  switch (category) {
    case "corte":
      return { cut: item.id, length: item.length }
    case "cor":
      return { color: item.hex }
    case "comprimento":
      return { length: item.length }
    case "textura":
      return { texture: item.id }
    case "estilo":
      return { style: item.id }
  }
}
function catalogArt(category, item, hair, index) {
  if (category === "corte") return CutPhoto({ cut: item.id })
  const reference =
    category === "comprimento" ? LENGTH_PHOTOS[item.length] : item
  if (reference.photo)
    return html`<img${attr("src", reference.photo)}${attr("alt", reference.alt)} loading="lazy" width="960" height="960">`
  if (category === "cor")
    return html`<span class="catalog-swatch"${attr("style", { background: item.hex })}></span>`
  return HairSketch({ hair, id: "catalog-" + index })
}
export default function Explore() {
  const { hair, setHair } = appState()
  const tab = pageValue("catalog", "corte")
  const category = categories.find((c) => c.id === tab)
  return html`<div class="catalog-page">
    ${PageHead({ eyebrow: "Catálogo capilar", title: "Explore seu estilo.", sub: "Escolha uma referência para abrir no simulador e fazer seus ajustes." })}
    <div class="catalog-body">
      ${Tabs({ variant: "pill", value: tab, onChange: pageSetter("catalog"), items: categories })}
      <div class="catalog-grid">${category.items.map((item, i) => {
        const next = { ...hair, ...options(tab, item) }
        return html`<button class="catalog-card"${attr("onClick", () => {
          setHair(next)
          go("simulador?aba=" + tab)
        })}>
          <span class="catalog-art">${catalogArt(tab, item, next, i)}</span>
          <span class="catalog-caption"><span><strong>${item.name}</strong>${(item.desc || item.group) && html`<small>${item.desc || item.group}</small>`}</span>${ArrowUpRight({ size: 17 })}</span>
        </button>`
      })}</div>
    </div></div>`
}
