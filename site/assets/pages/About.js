import { html, attr } from "../lib/dom.js"
import { Button, Eyebrow } from "../components/ui.js"
import { go } from "../lib/store.js"
const aboutImage = new URL("../images/pag-sobre.webp", import.meta.url).href

export default function About() {
  return html`<div class="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
      ${Eyebrow({ children: html`Sobre a Hairstyle` })}
      <div class="mt-6 grid items-center gap-12 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h1 class="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.035em] md:text-6xl">Ajudar você a visualizar seu próximo estilo antes de transformar seu cabelo.</h1>
          <div class="mt-8 max-w-xl space-y-4 text-lg leading-relaxed text-ink/65">
            <p>Muita gente procura referências na internet, tenta reproduzir o visual e se frustra com o resultado. A Hairstyle nasceu para resolver isso.</p>
            <p>Aqui você escolhe uma foto de referência, experimenta combinações em um esboço 2D e leva os dois visuais favoritos para a conversa com o profissional.</p>
          </div>
          <div class="mt-8 flex flex-wrap gap-3">${Button({ onClick: () => go("simulador"), children: html`Começar simulação` })}${Button({ variant: "outline", onClick: () => go("contato"), children: html`Fale conosco` })}</div>
        </div>
        <div class="mt-8 flex flex-wrap gap-3">
          ${Button({ onClick: () => go("estilos"), children: html`Explorar estilos` })}
          ${Button({ variant: "outline", onClick: () => go("contato"), children: html`Fale conosco` })}
        </div>
      </div>
      <div class="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-ink">
        <img${attr("src", aboutImage)} alt="Pessoas com diferentes estilos de cabelo" width="1200" height="896" decoding="async" class="absolute inset-0 h-full w-full" ${attr("style", { objectFit: "cover" })}>
      </div>
    </div>
    <div class="mt-20 grid gap-4 md:grid-cols-3">
      ${[
        ["Informar", "Conteúdos acessíveis para conhecer melhor as possibilidades de cuidado capilar."],
        ["Inspirar", "Referências de cortes, cores, texturas e penteados para ampliar suas ideias."],
        ["Conectar", "Uma ponte entre clientes e profissionais para conversas mais claras."],
      ].map(([title, text], index) => html`<div${attr("data-key", title)} class="rounded-3xl border border-ink/10 p-7"><div class="font-mono text-xs text-violet">0${index + 1}</div><h3 class="mt-6 font-display text-2xl font-semibold tracking-tight">${title}</h3><p class="mt-2 text-sm text-ink/60">${text}</p></div>`)}
    </div>
  </div>`
}
