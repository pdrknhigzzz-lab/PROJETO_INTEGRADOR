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
            <p>Com modelos 3D de manequins e cabelos, você testa cortes, comprimentos, cores e texturas considerando as proporções do seu rosto, e ainda recebe orientações de cuidados e produtos.</p>
          </div>
          <div class="mt-8 flex gap-3">${Button({ onClick: () => go("simulador"), children: html`Começar simulação` })}${Button({ variant: "outline", onClick: () => go("contato"), children: html`Fale conosco` })}</div>
        </div>
        <div class="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-ink">
          <img${attr("src", aboutImage)} alt="Grupo de pessoas com diferentes cortes e texturas de cabelo em um salão" width="1200" height="896" decoding="async" class="absolute inset-0 h-full w-full"${attr("style", { objectFit: "cover" })}>
        </div>
      </div>
      <div class="mt-20 grid gap-4 md:grid-cols-3">
        ${[
          ["Visualizar", "Ver antes reduz a incerteza e o arrependimento."],
          [
            "Personalizar",
            "Cada rosto e cada fio pedem possibilidades próprias.",
          ],
          [
            "Transformar",
            "A mudança acontece com mais confiança, no salão ou em casa.",
          ],
        ].map(
          ([t, d], i) =>
            html`<div${attr("data-key", t)} class="rounded-3xl border border-ink/10 p-7"><div class="font-mono text-xs text-violet">0${i + 1}</div><h3 class="mt-6 font-display text-2xl font-semibold tracking-tight">${t}</h3><p class="mt-2 text-sm text-ink/60">${d}</p></div>`,
        )}
      </div>
    </div>`
}
