import { html, attr } from "../lib/dom.js"
import { ArrowRight, Scissors, Droplets, Users, Sparkles, Check, Palette } from "../lib/icons.js"
import { Badge, Button, Eyebrow, ProductCard } from "../components/ui.js"
import { go } from "../lib/store.js"
import { PRODUCTS } from "../lib/data.js"

const aboutImage = new URL("../images/pag-sobre.webp", import.meta.url).href
const salonImage = new URL("../images/pag-para-profissionais-card1.webp", import.meta.url).href
const consultationImage = new URL("../images/pag-para-profissionais-card3.webp", import.meta.url).href

export default function Landing() {
  return html`<div>
    <section class="relative overflow-hidden bg-ink text-white">
      <div class="absolute inset-0 grain-grid opacity-60"></div>
      <div class="absolute -right-40 -top-20 size-[620px] rounded-full bg-violet/30 blur-[140px]"></div>
      <div class="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-[1.05fr_.95fr]">
        <div class="rise">
          ${Badge({ tone: "light", children: html`${Sparkles({ size: 12 })}Consultoria e cuidado capilar` })}
          <h1 class="mt-6 max-w-3xl font-display text-[clamp(2.8rem,7vw,5.6rem)] font-semibold leading-[0.96] tracking-[-0.045em]">Entenda seu cabelo. <span class="bg-gradient-to-r from-violet to-lilac bg-clip-text text-transparent">Cuide melhor dele.</span></h1>
          <p class="mt-7 max-w-xl text-lg leading-relaxed text-white/65">Encontre inspirações, conheça possibilidades de cortes e descubra orientações para cuidar dos seus fios com mais confiança.</p>
          <div class="mt-9 flex flex-wrap gap-3">
            ${Button({ size: "lg", iconRight: ArrowRight({ size: 18 }), onClick: () => go("estilos"), children: html`Explorar estilos` })}
            ${Button({ size: "lg", variant: "outline-light", onClick: () => go("contato"), children: html`Falar com a equipe` })}
          </div>
          <div class="mt-12 flex flex-wrap gap-8 border-t border-white/10 pt-6 font-mono text-xs uppercase tracking-wider text-white/45">
            <div><div class="font-display text-3xl normal-case tracking-tight text-white">Estilos</div>inspiração</div>
            <div><div class="font-display text-3xl normal-case tracking-tight text-white">Cuidados</div>orientação</div>
            <div><div class="font-display text-3xl normal-case tracking-tight text-white">Pessoas</div>consultoria</div>
          </div>
        </div>
        <div class="relative mx-auto w-full max-w-[560px]">
          <div class="absolute -inset-5 rounded-[2rem] bg-violet/20 blur-2xl"></div>
          <img src="${aboutImage}" alt="Pessoas com diferentes estilos de cabelo" class="relative aspect-[4/5] w-full rounded-[2rem] object-cover shadow-2xl" />
          <div class="absolute -bottom-5 -left-3 rounded-2xl border border-white/15 bg-ink/85 p-4 shadow-xl backdrop-blur sm:-left-8">
            <div class="flex items-center gap-2 text-lilac">${Check({ size: 16 })}<span class="font-mono text-[10px] uppercase tracking-wider">Sua jornada capilar</span></div>
            <p class="mt-1 font-display text-xl font-semibold">Informação para escolher melhor.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      ${Eyebrow({ children: html`Nossa proposta` })}
      <h2 class="mt-4 max-w-4xl font-display text-4xl font-semibold leading-[1.02] tracking-[-0.035em] md:text-6xl">Cuidar do cabelo começa com boas escolhas.</h2>
      <p class="mt-6 max-w-2xl text-lg leading-relaxed text-ink/60">Cada cabelo tem características e necessidades próprias. A Hairstyle reúne referências e informações para ajudar você a conversar com profissionais e encontrar caminhos que façam sentido para sua rotina.</p>
      <div class="mt-12 grid gap-5 md:grid-cols-3">
        ${Feature({ icon: Scissors, title: "Inspiração de estilos", text: "Explore cortes, comprimentos e penteados para levar referências ao seu profissional." })}
        ${Feature({ icon: Droplets, title: "Rotina de cuidados", text: "Conheça práticas, produtos e hábitos que ajudam a manter os fios bem cuidados." })}
        ${Feature({ icon: Users, title: "Orientação profissional", text: "Conheça a proposta da Hairstyle para aproximar clientes e profissionais." })}
      </div>
    </section>

    <section class="bg-mist py-20 md:py-28">
      <div class="mx-auto grid max-w-7xl items-center gap-12 px-5 md:px-8 lg:grid-cols-2">
        <div class="overflow-hidden rounded-[2rem] bg-white">
          <img src="${salonImage}" alt="Atendimento profissional em um salão" class="aspect-[5/4] w-full object-cover" />
        </div>
        <div>
          ${Eyebrow({ children: html`Como podemos ajudar` })}
          <h2 class="mt-4 font-display text-4xl font-semibold leading-tight tracking-[-0.035em] md:text-5xl">Referências melhores para conversas mais claras.</h2>
          <p class="mt-5 text-lg leading-relaxed text-ink/60">Use o catálogo para reunir ideias, consulte os conteúdos de cuidados e converse com a equipe sobre dúvidas e possibilidades para o seu cabelo.</p>
          <div class="mt-8 flex flex-wrap gap-3">
            ${Button({ onClick: () => go("estilos"), children: html`Ver catálogo de estilos` })}
            ${Button({ variant: "outline", onClick: () => go("cuidados"), children: html`Conhecer cuidados` })}
          </div>
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <div class="flex flex-wrap items-end justify-between gap-6">
        <div>
          ${Eyebrow({ children: html`Cuidados capilares` })}
          <h2 class="mt-4 max-w-2xl font-display text-4xl font-semibold tracking-[-0.035em] md:text-5xl">Informação para sua rotina.</h2>
        </div>
        ${Button({ variant: "dark", iconRight: ArrowRight({ size: 16 }), onClick: () => go("cuidados"), children: html`Ver orientações` })}
      </div>
      <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        ${PRODUCTS.slice(0, 3).map((p) => ProductCard({ p: p }))}
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-5 pb-20 md:px-8">
      <div class="grid items-center gap-10 overflow-hidden rounded-[2rem] bg-ink p-8 text-white md:p-14 lg:grid-cols-2">
        <div>
          ${Eyebrow({ light: true, children: html`Para profissionais` })}
          <h2 class="mt-4 font-display text-4xl font-semibold leading-tight tracking-[-0.035em] md:text-5xl">Uma parceria para valorizar o atendimento.</h2>
          <p class="mt-5 max-w-md text-white/60">Conheça a proposta da Hairstyle para cabeleireiros, barbeiros e salões.</p>
          ${Button({ className: "mt-8", variant: "light", onClick: () => go("profissionais"), children: html`Conhecer a área profissional` })}
        </div>
        <img src="${consultationImage}" alt="Profissional conversando com cliente sobre cabelo" class="aspect-[5/4] w-full rounded-2xl object-cover" />
      </div>
    </section>

    <section class="relative overflow-hidden bg-gradient-to-br from-violet to-[#8a5cff] py-20 text-center text-white">
      <div class="relative mx-auto max-w-3xl px-5">
        ${Palette({ className: "mx-auto mb-5", size: 32 })}
        <h2 class="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.04em] md:text-6xl">Seu cabelo merece cuidado e atenção.</h2>
        <p class="mt-5 text-lg text-white/80">Converse com a equipe Hairstyle e descubra como podemos ajudar.</p>
        ${Button({ size: "lg", variant: "light", className: "mt-8", onClick: () => go("contato"), children: html`Entre em contato` })}
      </div>
    </section>
  </div>`
}

function Feature({ icon: Icon, title, text }) {
  return html`<article class="rounded-3xl border border-ink/10 p-7 transition hover:-translate-y-1 hover:shadow-lg">
    <span class="grid size-12 place-items-center rounded-2xl bg-ink text-white">${Icon({ size: 22, strokeWidth: 1.5 })}</span>
    <h3 class="mt-6 font-display text-xl font-semibold tracking-tight">${title}</h3>
    <p class="mt-2 text-sm leading-relaxed text-ink/60">${text}</p>
  </article>`
}
