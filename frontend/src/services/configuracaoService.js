import { apiGet, apiPut } from "./api";

export function buscarConfiguracao() {
  return apiGet("/configuracao");
}

export function atualizarConfiguracao(dados, senhaProprietario) {
  return apiPut("/configuracao", dados, {
    "X-Senha-Proprietario": senhaProprietario,
  });
}
