import { api } from "../lib/api.js"
import { html, attr } from "../lib/dom.js"
import {
  Mail,
  Lock,
  User,
  ArrowLeft,
  ShieldCheck,
  Check,
} from "../lib/icons.js"
import { Button, Field, Logo } from "../components/ui.js"
import { go, appState, pageValue, pageSetter } from "../lib/store.js"
const loginImage = new URL("../images/salao.webp", import.meta.url).href
export default function Auth({ mode }) {
  const { login } = appState()
  const recoveryEmail = pageValue("recoveryEmail", "")
  const setRecoveryEmail = pageSetter("recoveryEmail")
  const sent = pageValue("sent", false)
  const setSent = pageSetter("sent")
  const mismatch = pageValue("mismatch", false)
  const setMismatch = pageSetter("mismatch")
  const passwordsDiffer = (form) => {
    const confirm = form.elements.namedItem("confirm")?.value
    return Boolean(
      confirm && confirm !== form.elements.namedItem("password")?.value,
    )
  }
  const checkPasswords = (e) => setMismatch(passwordsDiffer(e.target.form))
  const reset = mode === "redefinir"
  const params = new URLSearchParams(location.hash.split("?")[1] || "")
  const submit = async (e) => {
    e.preventDefault()
    const form = e.target
    const data = Object.fromEntries(new FormData(form))
    if (mode === "recuperar") {
      const reply = await api("forgot", data)
      setRecoveryEmail(
        reply.localDelivery
          ? "As instruções de teste ficam na pasta var/emails do projeto, se a conta existir."
          : "Se este e-mail estiver cadastrado, você receberá o link de recuperação.",
      )
      setSent(true)
      return
    }
    if ((mode === "cadastro" || reset) && passwordsDiffer(form)) {
      setMismatch(true)
      form.elements.namedItem("confirm").focus()
      return
    }
    if (reset) {
      await api("reset", { ...data, token: params.get("token") || "" })
      appState().clearSession()
      setSent(true)
      return
    }
    await login(data, mode === "cadastro")
    const next = params.get("proxima")
    go(["perfil", "visuais", "dashboard"].includes(next) ? next : "dashboard")
  }
  return html`<div class="grid min-h-[calc(100vh-68px)] lg:grid-cols-2">
      <div class="flex items-center justify-center px-5 py-14">
        <form${attr("onSubmit", submit)} class="rise w-full max-w-sm">
          ${Logo({ size: 22 })}
          ${mode === "recuperar" && html`<button type="button"${attr("onClick", () => go("entrar"))} class="mt-8 flex items-center gap-1.5 text-sm text-ink/55 hover:text-ink">${ArrowLeft({ size: 15 })}Voltar</button>`}
          <h1 class="mt-8 font-display text-4xl font-semibold leading-none tracking-[-0.035em]">
            ${
              mode === "entrar"
                ? "Entre na sua conta."
                : mode === "cadastro"
                  ? "Crie sua conta."
                  : sent
                    ? reset
                      ? "Senha redefinida."
                      : "Confira as instruções."
                    : reset
                      ? "Defina sua nova senha."
                      : "Recuperar senha."
            }
          </h1>
          <p class="mt-3 text-ink/60">
            ${
              mode === "entrar"
                ? "Entre para continuar de onde parou."
                : mode === "cadastro"
                  ? "Leva menos de um minuto. Seu cabelo agradece."
                  : sent
                    ? reset
                      ? "Sua senha foi alterada. Entre usando a nova senha."
                      : recoveryEmail
                    : reset
                      ? "Escolha uma senha com pelo menos 8 caracteres."
                      : "Informe seu e-mail para receber o link de recuperação de senha."
            }
          </p>

          ${
            !sent &&
            html`<div class="mt-8 space-y-4">
              ${mode === "cadastro" && Field({ label: "Nome", name: "name", autocomplete: "name", icon: User({}), placeholder: "Como devemos te chamar?", required: true, minLength: 2, maxLength: 100 })}
              ${!reset && Field({ label: "E-mail", name: "email", autocomplete: "email", type: "email", icon: Mail({}), placeholder: "voce@email.com", required: true })}
              ${mode !== "recuperar" && Field({ label: "Senha", name: "password", autocomplete: mode === "cadastro" || reset ? "new-password" : "current-password", type: "password", icon: Lock({}), placeholder: "••••••••", onChange: mode === "cadastro" || reset ? checkPasswords : undefined, required: true, minLength: mode === "entrar" ? 1 : 8, maxLength: 72, hint: mode === "cadastro" || reset ? "Mínimo de 8 caracteres (máximo de 72 bytes)." : undefined })}
              ${(mode === "cadastro" || reset) && Field({ label: "Confirmar senha", name: "confirm", autocomplete: "new-password", type: "password", icon: Lock({}), placeholder: "••••••••", onChange: checkPasswords, required: true, "aria-invalid": mismatch, error: mismatch ? "As senhas não coincidem." : undefined })}
            </div>`
          }

          ${mode === "entrar" && html`<button type="button"${attr("onClick", () => go("recuperar"))} class="mt-3 text-sm font-medium text-violet hover:underline">Esqueci minha senha</button>`}

          ${
            sent
              ? Button({
                  type: "button",
                  size: "lg",
                  className: "mt-8 w-full",
                  onClick: () => go("entrar"),
                  children: html`Voltar para o login`,
                })
              : Button({
                  type: "submit",
                  size: "lg",
                  className: "mt-7 w-full",
                  children: html`${
                    mode === "entrar"
                      ? "Entrar"
                      : mode === "cadastro"
                        ? "Criar conta"
                        : reset
                          ? "Salvar nova senha"
                          : "Enviar link"
                  }`,
                })
          }

          ${mode !== "recuperar" && html`<p class="mt-4 flex items-center gap-2 text-xs text-ink/50">${ShieldCheck({ size: 15, className: "text-violet" })}Sua senha é protegida antes de ser armazenada.</p>`}

          <p class="mt-8 text-sm text-ink/60">
            ${
              mode === "cadastro"
                ? html`Já tem conta? <button type="button"${attr("onClick", () => go("entrar"))} class="font-medium text-violet hover:underline">Entrar</button>`
                : html`Novo por aqui? <button type="button"${attr("onClick", () => go("cadastro"))} class="font-medium text-violet hover:underline">Criar uma conta</button>`
            }
          </p>
        </form>
      </div>

      <div class="relative hidden overflow-hidden bg-ink lg:block">
        <img${attr("src", loginImage)} alt="" width="1000" height="1250" decoding="async" class="auth-photo">
        <div class="auth-shade"></div>
        <div class="absolute inset-x-12 bottom-12 text-white">
          <p class="font-display text-3xl font-semibold leading-tight tracking-tight">Teste antes de transformar.</p>
          <ul class="mt-5 space-y-2 text-sm text-white/65">
            ${["Salve seus visuais favoritos", "Compare cortes lado a lado", "Receba uma rotina de cuidados"].map((t) => html`<li${attr("data-key", t)} class="flex items-center gap-2">${Check({ size: 15, className: "text-lilac" })}${t}</li>`)}
          </ul>
        </div>
      </div>
    </div>`
}
