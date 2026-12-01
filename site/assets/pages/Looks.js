import { DeleteLookButton, DeleteLookDialog } from "../components/LookDelete.js"
import { html, attr } from "../lib/dom.js"
import { appState, go, pageValue, pageSetter } from "../lib/store.js"
import { colorName, cutName, textureName } from "../lib/data.js"
import { PageHead, Tabs } from "../components/ui.js"
import { CutPhoto } from "../components/HairPreview.js"
import { Heart } from "../lib/icons.js"

export default function Looks() {
  const { looks, setHair, setCompare, toggleFavorite } = appState()
  const tab = pageValue("collection", "todos")
  const visible =
    tab === "todos" ? looks : looks.filter((look) => look.favorite)
  function open(look) {
    if (look.pair) {
      setCompare(look.pair)
      go("comparar")
    } else {
      setHair(look.hair)
      go("simulador")
    }
  }
  return html`<div class="catalog-page">
    ${PageHead({ eyebrow: "Meu estúdio", title: "Visuais salvos", sub: "Reabra as fichas e comparações guardadas na sua conta." })}
    <div class="catalog-body">
      ${Tabs({
        items: [
          { id: "todos", label: "Todos" },
          { id: "favoritos", label: "Favoritos" },
        ],
        value: tab,
        onChange: pageSetter("collection"),
        variant: "pill",
      })}
      ${
        visible.length
          ? html`<div class="catalog-grid">${visible.map(
              (
                look,
              ) => html`<article class="saved-card"${attr("data-key", look.id)}>
        <button${attr("onClick", () => open(look))}>
          <span${attr("class", look.pair ? "saved-pair" : "saved-photo")}>${(look.pair ?? [look.hair]).map((h) => CutPhoto({ cut: h.cut }))}</span>
          <span class="saved-caption"><strong>${look.name}</strong><small>${cutName(look.hair.cut)} · ${colorName(look.hair.color)} · ${textureName(look.hair.texture)}</small><small>${look.date}</small></span>
        </button>
        <button class="favorite-toggle"${attr("aria-label", "Favorito: " + look.name)}${attr("aria-pressed", look.favorite)}${attr("onClick", () => toggleFavorite(look.id))}>${Heart({ size: 18 })}</button>
        ${DeleteLookButton({ look })}
      </article>`,
            )}</div>`
          : html`<div class="empty-looks"><p>${
              tab === "todos"
                ? "Você ainda não salvou um visual. Escolha um corte no simulador e toque em Salvar visual."
                : "Marque o coração de um visual salvo para encontrá-lo aqui."
            }</p><a href="#/simulador" class="home-text-link">Abrir simulador →</a></div>`
      }
    </div>${DeleteLookDialog()}</div>`
}
