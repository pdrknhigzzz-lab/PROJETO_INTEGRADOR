import { html, attr } from "../lib/dom.js"
import { appState, pageValue, pageSetter } from "../lib/store.js"
import { Button, Modal } from "./ui.js"

export function DeleteLookButton({ look }) {
  return html`<button type="button" class="delete-look"${attr("aria-label", "Excluir " + look.name)}${attr("onClick", () => pageSetter("deleteLook")(look))}>Excluir</button>`
}
export function DeleteLookDialog() {
  const look = pageValue("deleteLook", null)
  return Modal({
    open: !!look,
    title: "Excluir visual?",
    onClose: () => pageSetter("deleteLook")(null),
    children:
      look &&
      html`<p>O visual “${look.name}” será removido da sua conta.</p>
      <div class="mt-6 flex gap-2">
        ${Button({ variant: "outline", onClick: () => pageSetter("deleteLook")(null), children: html`Cancelar` })}
        ${Button({
          onClick: async () => {
            await appState().deleteLook(look.id)
            pageSetter("deleteLook")(null)
          },
          children: html`Excluir visual`,
        })}
      </div>`,
  })
}
