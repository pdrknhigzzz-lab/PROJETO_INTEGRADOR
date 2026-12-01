const endpoint = new URL(
  document.querySelector('meta[name="hairstyle-api"]').content,
  document.baseURI,
)
let csrf

export async function api(action, data) {
  if (data !== undefined && !csrf) await api("session")
  const url = new URL(endpoint)
  url.searchParams.set("action", action)
  let response
  try {
    response = await fetch(url, {
      method: data === undefined ? "GET" : "POST",
      credentials: "same-origin",
      headers:
        data === undefined
          ? {}
          : {
              "Content-Type": "application/json",
              "X-CSRF-Token": csrf,
            },
      ...(data !== undefined && { body: JSON.stringify(data) }),
      signal: AbortSignal.timeout(20000),
    })
  } catch {
    throw new Error(
      "Não foi possível conectar ao servidor. Confira a conexão e se o Apache/PHP está iniciado.",
    )
  }
  let result
  try {
    result = await response.json()
  } catch {
    throw new Error(
      "O servidor não executou a API PHP. Abra o projeto pelo localhost do Apache/XAMPP, com o MySQL iniciado.",
    )
  }
  if (result.csrf) csrf = result.csrf
  if (!response.ok) {
    const error = new Error(
      result.error || "Não foi possível concluir a operação.",
    )
    error.status = response.status
    if (response.status === 403) csrf = undefined
    throw error
  }
  return result
}
