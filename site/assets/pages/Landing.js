import { html, attr } from "../lib/dom.js"
import { go, appState } from "../lib/store.js"
import { CUTS, PRODUCTS } from "../lib/data.js"
import {
  ArrowRight,
  ArrowUpRight,
  GitCompare,
  Bookmark,
  Scissors,
} from "../lib/icons.js"
import { Button, ProductCard } from "../components/ui.js"
import { CutPhoto } from "../components/HairPreview.js"

const consultation = new URL("../images/consulta-capilar.webp", import.meta.url)
  .href

export default function Landing() {
  const { setHair } = appState()
  function tryCut(cut) {
    setHair((hair) => ({ ...hair, cut: cut.id, length: cut.length }))
    go("simulador")
  }
  return html`<div class="home">
    <section class="home-hero">
      <div class="home-hero-inner">
        <div class="home-intro">
          <span class="section-label">Consultoria e cuidado capilar</span>
          <h1>Seu próximo <br><em>visual.</em></h1>
          <p>Do primeiro corte de referência à conversa no salão. Explore fotos, experimente cores e compare os estilos que têm a sua cara.</p>
          <div class="home-actions">
            ${Button({ size: "lg", iconRight: ArrowRight({ size: 18 }), onClick: () => go("simulador"), children: html`Abrir simulador` })}
            <a href="#/estilos" class="home-text-link">Explorar estilos ${ArrowUpRight({ size: 16 })}</a>
          </div>
        </div>
        <div class="home-portrait"><img${attr("src", consultation)} width="1000" height="1250" alt="Pessoa de cabelo ondulado consultando referências capilares pelo celular" fetchpriority="high"></div>
      </div>
    </section>
    <section class="home-section">
      <div class="home-section-title"><div><span class="section-label">Catálogo de cortes</span><h2>Qual você quer experimentar?</h2></div><a href="#/estilos" class="home-text-link">Todos os estilos ${ArrowUpRight({ size: 16 })}</a></div>
      <div class="home-cuts">${CUTS.map(
        (c) => html`<button class="home-cut"${attr("onClick", () => tryCut(c))}>
        ${CutPhoto({ cut: c.id })}<span><strong>${c.name}</strong>${ArrowUpRight({ size: 16 })}</span></button>`,
      )}</div>
    </section>
    <section class="home-how"><div class="home-section">
      <span class="section-label">Como funciona</span><h2>Leve sua ideia ao salão.</h2>
      <div class="home-steps">${[
        [
          Scissors,
          "Escolha o corte",
          "Veja o comprimento, as camadas e o acabamento nas fotos de referência.",
          "#/simulador",
        ],
        [
          GitCompare,
          "Compare dois visuais",
          "Coloque as opções lado a lado e veja o que muda no esboço.",
          "#/comparar",
        ],
        [
          Bookmark,
          "Guarde suas escolhas",
          "Salve a ficha com o corte, a cor e a textura para consultar depois.",
          "#/visuais",
        ],
      ].map(
        ([icon, title, body, href]) =>
          html`<a${attr("href", href)}>${icon({ size: 23 })}<h3>${title}</h3><p>${body}</p></a>`,
      )}</div>
    </div></section>
    <section class="home-section">
      <div class="home-section-title"><div><span class="section-label">Cuidados capilares</span><h2>Depois do corte</h2></div><a href="#/cuidados" class="home-text-link">Ver cuidados ${ArrowUpRight({ size: 16 })}</a></div>
      <div class="home-products">${PRODUCTS.slice(0, 3).map((p) => ProductCard({ p, fillImage: true }))}</div>
    </section>
    <section class="home-how"><div class="home-section home-partner"><div><span class="section-label">Para profissionais</span><h2>Referências para o atendimento</h2><p>Explore maneiras de conversar sobre cortes e cuidados com seus clientes.</p><a class="home-text-link" href="#/profissionais">Conhecer a área profissional ${ArrowUpRight({ size: 16 })}</a></div><img src="${new URL("../images/pag-para-profissionais-card3.webp", import.meta.url).href}" alt="Profissional e cliente no salão" loading="lazy" width="1200" height="896"></div></section>
  </div>`
}
