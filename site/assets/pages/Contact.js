import { api } from "../lib/api.js"
import { appState } from "../lib/store.js"
import { html, attr } from "../lib/dom.js"
import { pageValue, pageSetter } from "../lib/store.js"
import { Mail, User, Check } from "../lib/icons.js"
import { Button, Card, Field, PageHead } from "../components/ui.js"
export default function Contact() {
  const sent = pageValue("sent", false)
  const setSent = pageSetter("sent")
  return html`<div>
      ${PageHead({ eyebrow: "Suporte Hairstyle", title: "Fale com a gente.", sub: "Envie dúvidas e sugestões para a equipe do Hairstyle." })}
      <div class="mx-auto grid max-w-7xl gap-8 px-5 pb-24 md:px-8 lg:grid-cols-[1.2fr_1fr]">
        ${Card({
          className: "p-8",
          children: html`
          ${
            sent
              ? html`<div class="grid min-h-80 place-items-center text-center">
              <div>
                <span class="mx-auto grid size-14 place-items-center rounded-full bg-violet text-white">${Check({})}</span>
                <h2 class="mt-5 font-display text-3xl font-semibold tracking-tight">Mensagem registrada.</h2>
                <p class="mt-2 text-ink/60">Sua mensagem foi recebida e registrada pela equipe.</p>
                ${Button({ variant: "outline", className: "mt-6", onClick: () => setSent(false), children: html`Enviar outra` })}
              </div>
            </div>`
              : html`<form class="space-y-5"${attr("onSubmit", async (e) => {
                  e.preventDefault()
                  await api(
                    "contact",
                    Object.fromEntries(new FormData(e.target)),
                  )
                  setSent(true)
                })}>
              ${Field({ label: "Nome", name: "name", value: appState().user?.name, minLength: 2, maxLength: 100, icon: User({}), placeholder: "Seu nome", required: true })}
              ${Field({ label: "E-mail", name: "email", value: appState().user?.email, maxLength: 150, type: "email", icon: Mail({}), placeholder: "voce@email.com", required: true })}
              ${Field({ label: "Mensagem", name: "message", minLength: 10, maxLength: 5000, textarea: true, placeholder: "Como podemos ajudar?", required: true })}
              ${Button({ size: "lg", type: "submit", className: "w-full sm:w-auto", children: html`Enviar mensagem` })}
            </form>`
          }
        `,
        })}
        <aside class="contact-aside">
          <h2>Sobre o projeto</h2><p>Conheça a história do Hairstyle e como usar as referências no salão.</p>
          <a href="#/sobre" class="home-text-link">Conhecer o Hairstyle →</a>
        </aside>
      </div>
    </div>`
}
