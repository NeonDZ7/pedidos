
const API_URL = "http://localhost:8080";

async function extrairMensagemErro(response) {
  const mensagem = await response.text();

  if (!mensagem) {
    return `Erro na API: ${response.status}`;
  }

  try {
    const erro = JSON.parse(mensagem);

    return (
      erro.detail ||
      erro.message ||
      erro.title ||
      `Erro na API: ${response.status}`
    );
  } catch {
    return mensagem;
  }
}

export async function apiGet(endpoint) {
  const response = await fetch(`${API_URL}${endpoint}`);

  if (!response.ok) {
    throw new Error(await extrairMensagemErro(response));
  }

  return response.json();
}

export async function apiPost(endpoint, dados, headers = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: JSON.stringify(dados),
  });

  if (!response.ok) {
    throw new Error(await extrairMensagemErro(response));
  }

  return response.status === 204 ? null : response.json();
}

export async function apiPut(endpoint, dados, headers = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: JSON.stringify(dados),
  });

  if (!response.ok) {
    throw new Error(await extrairMensagemErro(response));
  }

  return response.status === 204 ? null : response.json();
}

export async function apiDelete(endpoint, headers = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "DELETE",
    headers,
  });

  if (!response.ok) {
    throw new Error(await extrairMensagemErro(response));
  }

  return null;
}
