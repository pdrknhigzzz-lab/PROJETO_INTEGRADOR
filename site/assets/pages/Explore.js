import { html } from "../lib/dom.js"
import { Scissors, Palette, Sparkles, ArrowRight } from "../lib/icons.js"
import { Button, PageHead } from "../components/ui.js"
import { CUTS, COLORS, LENGTHS, STYLES, TEXTURES } from "../lib/data.js"
import { go } from "../lib/store.js"

const GROUPS = [
  { title: "Cortes", subtitle: "Referências para diferentes comprimentos e propostas.", icon: Scissors, values: CUTS.map((x) => x.name) },
  { title: "Cores", subtitle: "Tons naturais e opções de coloração para pesquisar.", icon: Palette, values: COLORS.map((x) => x.name) },
  { title: "Comprimentos", subtitle: "Inspirações para cabelos curtos, médios e longos.", icon: Sparkles, values: LENGTHS },
  { title: "Texturas", subtitle: "Informações para reconhecer e valorizar diferentes texturas.", icon: Sparkles, values: TEXTURES.map((x) => x.name) },
  { title: "Penteados", subtitle: "Ideias para o dia a dia e ocasiões especiais.", icon: Sparkles, values: STYLES.map((x) => x.name) },
]

export default function Explore() {
  return html`<div>
    ${PageHead({ eyebrow: "Inspiração capilar", title: "Encontre referências para seu próximo estilo.", sub: "Explore cortes, cores, comprimentos, texturas e penteados. Use as referências para conversar com um profissional sobre o que combina com sua rotina e seus objetivos." })}
    <div class="mx-auto max-w-7xl px-5 pb-24 md:px-8">
      <div class="grid gap-5 md:grid-cols-2">
        ${GROUPS.map((group, index) => {
          const Icon = group.icon
          return html`<section class="rounded-3xl border border-ink/10 bg-white p-7 md:p-8 ${index === 0 ? "md:col-span-2" : ""}">
            <div class="flex items-start gap-4">
              <span class="grid size-12 shrink-0 place-items-center rounded-2xl bg-lilac-soft text-violet">${Icon({ size: 22 })}</span>
              <div>
                <h2 class="font-display text-2xl font-semibold tracking-tight">${group.title}</h2>
                <p class="mt-1 text-sm text-ink/60">${group.subtitle}</p>
              </div>
            </div>
            <div class="mt-6 flex flex-wrap gap-2">
              ${group.values.map((value) => html`<span class="rounded-full border border-ink/10 bg-mist px-4 py-2 text-sm text-ink/75">${value}</span>`)}
            </div>
          </section>`
        })}
      </div>
      <div class="mt-12 rounded-[2rem] bg-ink p-8 text-white md:p-12">
        <div class="max-w-2xl">
          <div class="font-mono text-xs uppercase tracking-[0.18em] text-lilac">Próximo passo</div>
          <h2 class="mt-4 font-display text-3xl font-semibold tracking-tight md:text-4xl">Leve suas referências para uma conversa profissional.</h2>
          <p class="mt-4 text-white/65">As referências ajudam a explicar o que você procura. Um profissional pode avaliar as características do seu cabelo e orientar sobre as possibilidades.</p>
          ${Button({ className: "mt-7", variant: "light", iconRight: ArrowRight({ size: 17 }), onClick: () => go("contato"), children: html`Fale com a equipe` })}
        </div>
      </div>
    </div>
  </div>`
}
