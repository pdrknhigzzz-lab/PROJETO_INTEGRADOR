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
import { Button, Field, Modal, Tabs, cx } from "../components/ui.js"
import {
  COLORS,
  CUTS,
  LENGTHS,
  LENGTH_PHOTOS,
  STYLES,
  TEXTURES,
  colorName,
  cutName,
  textureName,
} from "../lib/data.js"

import { CutPhoto, HairSketch } from "../components/HairPreview.js"

export default function Simulator() {
  const { hair, setHair, saveLook, setCompare, compare } = appState()
  const requestedTab = new URLSearchParams(location.hash.split("?")[1]).get(
    "aba",
  )
  const initialTab = ["cor", "comprimento", "textura", "estilo"].includes(
    requestedTab,
  )
    ? requestedTab
    : "corte"
  const tab = pageValue("tab", initialTab)
  const view = pageValue("view", initialTab === "corte" ? "foto" : "esboco")
  const setView = pageSetter("view")
  const setTab = pageSetter("tab")
  const saveOpen = pageValue("saveOpen", false)
  const setSaveOpen = pageSetter("saveOpen")
  const name = pageValue("name", "Meu novo visual")
  const setName = pageSetter("name")
  const saved = pageValue("saved", false)
  const setSaved = pageSetter("saved")
  const durable = pageValue("durable", true)
  const setDurable = pageSetter("durable")
  const alternate = pageValue("alternate", false)
  const setAlternate = pageSetter("alternate")
  const colorRef = COLORS.find((c) => c.hex === hair.color && c.photo)
  const cutRef = CUTS.find((c) => c.id === hair.cut)
  let photo = cutRef
  let photoTitle = cutRef.name
  if (tab === "comprimento") {
    photo = LENGTH_PHOTOS[hair.length]
    photoTitle = LENGTHS[hair.length]
  } else if (tab === "cor") {
    photo = colorRef ?? {
      photo: new URL(
        "../images/simulator/comparacao-tons.webp",
        import.meta.url,
      ).href,
      alt: "Três referências de cor, do castanho escuro ao loiro",
    }
    photoTitle = colorRef?.name ?? "Referências de tons naturais"
  } else if (alternate && hair.cut === "repicado") {
    photo = {
      photo: new URL("../images/simulator/repicado-longo.webp", import.meta.url)
        .href,
      alt: "Corte repicado longo com camadas que emolduram o rosto",
    }
    photoTitle = "Repicado em camadas longas"
  }
  const changeTab = (id) => {
    setTab(id)
    setView(id === "corte" ? "foto" : "esboco")
  }
  const configure = (patch) => {
    setHair((current) => ({ ...current, ...patch }))
    if (patch.cut) setAlternate(false)
    setView(patch.cut ? "foto" : "esboco")
  }
  const tabs = [
    { id: "corte", label: "Corte", icon: Scissors({ size: 15 }) },
    { id: "comprimento", label: "Comprimento", icon: Ruler({ size: 15 }) },
    { id: "cor", label: "Cor", icon: Palette({ size: 15 }) },
    { id: "textura", label: "Textura", icon: Waves({ size: 15 }) },
    { id: "estilo", label: "Penteado", icon: Shirt({ size: 15 }) },
  ]

  return html`<div class="simulator">
    <section class="sim-preview">
      <div class="sim-heading"><div><span class="section-label">Simulador 2D</span><h1>Seu estúdio de cortes</h1></div>
        <a href="#/rosto" class="sim-profile">${ScanFace({ size: 17 })} Perfil capilar</a></div>
      <div class="sim-stage">
        <div class="sim-view" role="group" aria-label="Visualização">
          ${[
            ["foto", "Fotografia"],
            ["esboco", "Esboço 2D"],
          ].map(
            ([id, label]) =>
              html`<button${attr("aria-pressed", id === view)}${attr("onClick", () => setView(id))}>${label}</button>`,
          )}
        </div>
        <figure class="sim-figure">
          ${
            view === "foto"
              ? html`<img${attr("src", photo.photo)}${attr("alt", photo.alt)}${attr("class", tab === "cor" ? "stage-art tone-art" : "stage-art")} width="960" height="960">`
              : HairSketch({ hair, className: "stage-art sketch-art" })
          }
          <figcaption><strong>${
            view === "foto" ? photoTitle : cutRef.name
          }</strong><span>${
            view === "foto"
              ? "Fotografia de referência"
              : "Esboço das suas escolhas"
          }</span></figcaption>
        </figure>
        ${view === "foto" && tab === "corte" && hair.cut === "repicado" && html`<button class="alternate-photo"${attr("onClick", () => setAlternate(!alternate))}>${alternate ? "Ver primeira referência" : "Ver camadas longas"}</button>`}
      </div>
      <p class="sim-summary" aria-live="polite"><span class="color-dot"${attr("style", { background: hair.color })}></span>${colorName(hair.color)} · ${LENGTHS[hair.length]} · ${textureName(hair.texture)} · ${STYLES.find((s) => s.id === hair.style)?.name}</p>
    </section>
    <aside class="sim-controls">
      <div class="sim-control-head"><h2>Personalize seu visual</h2>
        ${Tabs({ items: tabs, value: tab, onChange: changeTab, className: "sim-tabs" })}
      </div>
      <div class="sim-options">
        ${
          tab === "corte" &&
          html`<div class="cut-options">
          ${CUTS.map(
            (
              cut,
            ) => html`<button class="cut-option"${attr("aria-pressed", hair.cut === cut.id)}${attr("onClick", () => configure({ cut: cut.id, length: cut.length }))}>
            ${CutPhoto({ cut: cut.id })}<span><strong>${cut.name}</strong>${hair.cut === cut.id && Check({ size: 16 })}</span>
          </button>`,
          )}
        </div>`
        }
        ${
          tab === "comprimento" &&
          html`<div>
          <p class="text-sm leading-6 text-ink/55">Ajuste o comprimento e acompanhe a mudança no esboço.</p>
          <input type="range"${attr("min", 0)}${attr("max", LENGTHS.length - 1)}${attr("step", 1)}${attr("value", hair.length)}${attr("onChange", (event) => configure({ length: Number(event.target.value) }))} aria-label="Comprimento do cabelo" class="mt-7 w-full accent-violet">
          <div class="cut-options length-options">${LENGTHS.map(
            (
              length,
              index,
            ) => html`<button class="cut-option"${attr("aria-pressed", hair.length === index)}${attr("onClick", () => configure({ length: index }))}>
            <img${attr("src", LENGTH_PHOTOS[index].photo)}${attr("alt", LENGTH_PHOTOS[index].alt)} width="960" height="960"><span>${length}</span></button>`,
          )}</div>
        </div>`
        }

        ${
          tab === "cor" &&
          html`<div class="space-y-6">
          ${[...new Set(COLORS.map((c) => c.group))].map(
            (group) => html`<section>
            <h3 class="mb-3 font-mono text-[10px] uppercase tracking-[.16em] text-ink/45">${group}</h3>
            <div class="grid grid-cols-3 gap-3">
              ${COLORS.filter((color) => color.group === group).map((color) => {
                const selected = hair.color === color.hex
                return html`<button${attr("onClick", () => configure({ color: color.hex }))}${attr("aria-pressed", selected)}${attr("class", cx("rounded-2xl border p-2 text-left transition", selected ? "border-violet ring-2 ring-violet/15" : "border-ink/10 hover:border-ink/25"))}>
                  <span class="relative block h-12 rounded-xl" ${attr("style", { background: color.hex })}>${
                    selected
                      ? html`<span class="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-white text-violet">${Check({ size: 12 })}</span>`
                      : ""
                  }</span>
                  <span class="mt-2 block text-[11px] font-medium">${color.name}</span>
                </button>`
              })}
            </div>
          </section>`,
          )}
          <section><h3 class="color-reference-title">Referências de coloração</h3>
            <div class="cut-options">${COLORS.filter((c) => c.photo).map(
              (
                c,
              ) => html`<button class="cut-option tone-option"${attr("aria-pressed", hair.color === c.hex)}${attr(
                "onClick",
                () => {
                  configure({ color: c.hex })
                  setView("foto")
                },
              )}>
              <img${attr("src", c.photo)}${attr("alt", c.alt)} width="430" height="640"><span>${c.name}</span>
            </button>`,
            )}</div></section>
          <label class="flex items-center justify-between rounded-2xl border border-dashed border-ink/20 p-3 text-sm">
            Cor personalizada
            <input type="color"${attr("value", hair.color)}${attr("onChange", (event) => configure({ color: event.target.value }))} class="h-9 w-14 cursor-pointer rounded-lg border-0 bg-transparent">
          </label>
        </div>`
        }

        ${
          tab === "textura" &&
          html`<div class="grid grid-cols-2 gap-3">
          ${TEXTURES.map(
            (
              texture,
            ) => html`<button${attr("onClick", () => configure({ texture: texture.id }))}${attr("aria-pressed", hair.texture === texture.id)}${attr("class", cx("rounded-2xl border p-4 text-left transition", hair.texture === texture.id ? "border-violet bg-violet/5 ring-2 ring-violet/10" : "border-ink/10 hover:border-ink/25"))}>
            ${HairSketch({ hair: { ...hair, texture: texture.id }, id: "texture-" + texture.id, className: "option-sketch" })}<span class="block text-sm font-semibold">${texture.name}</span><span class="mt-1 block text-xs text-ink/50">${texture.desc}</span>
          </button>`,
          )}
        </div>`
        }

        ${
          tab === "estilo" &&
          html`<div class="grid grid-cols-2 gap-3">
          ${STYLES.map(
            (
              style,
            ) => html`<button${attr("onClick", () => configure({ style: style.id }))}${attr("aria-pressed", hair.style === style.id)}${attr("class", cx("rounded-2xl border p-4 text-left transition", hair.style === style.id ? "border-violet bg-violet/5 ring-2 ring-violet/10" : "border-ink/10 hover:border-ink/25"))}>
            ${HairSketch({ hair: { ...hair, style: style.id }, id: "style-" + style.id, className: "option-sketch" })}<span class="block text-sm font-semibold">${style.name}</span><span class="mt-1 block text-xs text-ink/50">${style.desc}</span>
          </button>`,
          )}
        </div>`
        }
      </div>

      <div class="sim-actions">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink/55">
          <span>${cutName(hair.cut)} · ${LENGTHS[hair.length]} · ${textureName(hair.texture)}</span>
          <span class="flex items-center gap-1.5"><span class="size-3 rounded-full border border-ink/15" ${attr("style", { background: hair.color })}></span>${colorName(hair.color)}</span>
        </div>
        <div class="flex gap-2">
          ${Button({
            className: "flex-1",
            icon: Bookmark({ size: 17 }),
            onClick: () => {
              setSaved(false)
              setSaveOpen(true)
            },
            children: html`Salvar visual`,
          })}
          ${Button({
            variant: "outline",
            icon: GitCompare({ size: 17 }),
            onClick: () => {
              setCompare([{ ...hair }, compare[1]])
              go("comparar")
            },
            children: html`Comparar`,
          })}
        </div>
      </div>
    </aside>

    ${Modal({
      open: saveOpen,
      onClose: () => setSaveOpen(false),
      title: saved ? "Visual salvo" : "Salvar visual",
      children: html`
        ${
          saved
            ? html`<div>
              <p class="text-sm text-ink/60">“${name.trim()}” foi adicionado aos seus estilos salvos. ${!durable && "O navegador só permite guardar este visual até fechar ou atualizar esta página."}</p>
              <div class="mt-6 flex gap-2">
                ${Button({ className: "flex-1", onClick: () => go("visuais"), children: html`Ver meus estilos` })}
                ${Button({ variant: "outline", onClick: () => setSaveOpen(false), children: html`Continuar` })}
              </div>
            </div>`
            : html`<form${attr("onSubmit", (event) => {
                event.preventDefault()
                setDurable(saveLook(name.trim()))
                setSaved(true)
              })}>
              ${Field({ label: "Nome do visual", required: true, pattern: ".*\\S.*", maxLength: 80, value: name, onChange: (event) => setName(event.target.value), autoFocus: true })}
              ${Button({ type: "submit", className: "mt-5 w-full", children: html`Salvar` })}
            </form>`
        }
      `,
    })}
  </div>`
}
