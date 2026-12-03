
const API_URL = "http://localhost:8080";

export async function apiGet(endpoint) {
  const response = await fetch(`${API_URL}${endpoint}`);

  if (!response.ok) {
    const mensagem = await response.text();
    throw new Error(mensagem || `Erro na API: ${response.status}`);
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
    const mensagem = await response.text();
    throw new Error(mensagem || `Erro na API: ${response.status}`);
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
    const mensagem = await response.text();
    throw new Error(mensagem || `Erro na API: ${response.status}`);
  }

  return response.status === 204 ? null : response.json();
}

export async function apiDelete(endpoint, headers = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "DELETE",
    headers,
  });

  if (!response.ok) {
    const mensagem = await response.text();
    throw new Error(mensagem || `Erro na API: ${response.status}`);
  }

  return null;
}
