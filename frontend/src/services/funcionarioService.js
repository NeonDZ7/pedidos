import { apiGet, apiPost } from "./api";

export function buscarFuncionarios() {
  return apiGet("/funcionarios");
}

export function criarFuncionario(dados, senhaProprietario) {
  return apiPost(
    "/funcionarios",
    dados,
    {
      "X-Senha-Proprietario": senhaProprietario,
    }
  );
}
