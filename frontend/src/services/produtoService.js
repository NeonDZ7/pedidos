import { apiGet, apiPost, apiPut } from "./api";

export function buscarProdutos(somenteAtivos = false) {
  return apiGet(`/produtos?somenteAtivos=${somenteAtivos}`);
}

export function buscarProdutoPorId(id) {
  return apiGet(`/produtos/${id}`);
}

export function criarProduto(dados) {
  return apiPost("/produtos", dados);
}

export function atualizarProduto(id, dados) {
  return apiPut(`/produtos/${id}`, dados);
}
