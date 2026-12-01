import { html, attr } from "../lib/dom.js"
import {
  ArrowRight,
  BadgeCheck,
  Scissors,
  Palette,
  Box,
  Save,
  Share2,
  Users,
} from "../lib/icons.js"
import { Badge, Button, Eyebrow } from "../components/ui.js"
import { go } from "../lib/store.js"
const STAGE_IMAGES = [
  new URL("../images/pag-para-profissionais-card1.webp", import.meta.url).href,
  new URL("../images/pag-para-profissionais-card2.webp", import.meta.url).href,
  new URL("../images/pag-para-profissionais-card3.webp", import.meta.url).href,
]
const FEATS = [
  [
    BadgeCheck,
    "Criar perfil profissional",
    "Apresente seu trabalho, especialidades e agenda.",
  ],
  [
    Scissors,
    "Apresentar cortes",
    "Apresente referências de cortes e estilos durante a conversa com o cliente.",
  ],
  [
    Palette,
    "Testar cores",
    "Converse sobre possibilidades de cor e cuidados antes do procedimento.",
  ],
  [
    Box,
    "Usar referências visuais",
    "Analise referências e alinhe as expectativas com o cliente.",
  ],
  [Save, "Registrar orientações", "Organize as referências e recomendações discutidas no atendimento."],
  [
    Share2,
    "Compartilhar o visual",
    "Compartilhe referências e orientações com o cliente.",
  ],
]
export default function Pro() {
  return html`<div>
      <section class="relative overflow-hidden bg-ink text-white">
        <div class="absolute inset-0 grain-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]"></div>
        <div class="absolute -left-32 top-10 size-[500px] rounded-full bg-violet/30 blur-[130px]"></div>
        <div class="relative mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          ${Badge({ tone: "light", children: html`${Users({ size: 12 })}Cabeleireiros · Barbeiros · Salões · Escolas` })}
          <h1 class="mt-6 max-w-4xl font-display text-[clamp(2.6rem,6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.04em]">Uma nova forma de apresentar possibilidades aos seus clientes.</h1>
          <p class="mt-6 max-w-xl text-lg text-white/65">Alinhe expectativas antes da tesoura. A Hairstyle apoia a conversa entre profissional e cliente com referências e informações capilares.</p>
          ${Button({ size: "lg", className: "mt-9", iconRight: ArrowRight({ size: 18 }), onClick: () => go("contato"), children: html`Conhecer a plataforma profissional` })}
        </div>
      </section>

      <section class="mx-auto max-w-7xl px-5 py-24 md:px-8">
        ${Eyebrow({ children: html`No atendimento` })}
        <h2 class="mt-4 max-w-2xl font-display text-4xl font-semibold tracking-[-0.035em] md:text-5xl">Do que o cliente imagina ao que você executa.</h2>
        <div class="mt-14 grid items-stretch gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
          ${Stage({
            n: "01",
            t: "Cliente imagina",
            d: "Traz uma refer\u00EAncia e uma ideia do resultado.",
            image: STAGE_IMAGES[0],
            imageAlt:
              "Profissional e cliente analisando uma referência de cabelo no salão",
          })}
          ${Arrow({})}
          ${Stage({
            n: "02",
            t: "Hairstyle orienta",
            d: "Referências visuais e informações para apoiar a conversa com o cliente.",
            hl: true,
            image: STAGE_IMAGES[1],
            imageAlt:
              "Cliente e profissional consultando referências de cabelo",
          })}
          ${Arrow({})}
          ${Stage({
            n: "03",
            t: "Profissional executa",
            d: "Com as escolhas conversadas e registradas pelo profissional.",
            image: STAGE_IMAGES[2],
            imageAlt:
              "Cabeleireira executando o corte escolhido com a cliente no salão",
          })}
        </div>
      </section>

      <section class="bg-mist py-24">
        <div class="mx-auto max-w-7xl px-5 md:px-8">
          ${Eyebrow({ children: html`Recursos` })}
          <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            ${FEATS.map(([I, t, d]) => {
              const Ic = I
              return html`<div${attr("data-key", t)} class="group rounded-3xl bg-white p-7 transition hover:-translate-y-1">
                  <span class="grid size-12 place-items-center rounded-2xl bg-ink text-white transition group-hover:bg-violet">${Ic({ size: 21, strokeWidth: 1.5 })}</span>
                  <h3 class="mt-6 font-display text-xl font-semibold tracking-tight">${t}</h3>
                  <p class="mt-2 text-sm leading-relaxed text-ink/60">${d}</p>
                </div>`
            })}
          </div>
          <div class="mt-12 flex justify-center">${Button({ size: "lg", onClick: () => go("contato"), children: html`Conhecer a plataforma profissional` })}</div>
        </div>
      </section>
    </div>`
}
const Stage = ({
  n,
  t,
  d,
  image,
  imageAlt,
  hl,
}) => html`<div${attr("class", `flex flex-col rounded-3xl border p-4 ${hl ? "border-violet/40 shadow-[0_24px_50px_-28px_rgba(108,59,255,.6)]" : "border-ink/10"}`)}>
    <div class="relative aspect-[4/3] min-h-[14rem] flex-1 overflow-hidden rounded-2xl"><img${attr("src", image)}${attr("alt", imageAlt)} width="1200" height="896" loading="lazy" decoding="async" class="absolute inset-0 h-full w-full"${attr("style", { objectFit: "cover" })}></div>
    <div class="px-2 pb-2 pt-5"><div class="font-mono text-xs text-violet">${n}</div><h3 class="font-display text-xl font-semibold tracking-tight">${t}</h3><p class="text-sm text-ink/55">${d}</p></div>
  </div>`
const Arrow = () =>
  html`<div class="grid place-items-center text-violet max-md:rotate-90">${ArrowRight({ size: 28, strokeWidth: 1.5 })}</div>`
