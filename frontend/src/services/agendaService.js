
import { apiGet, apiPut, apiDelete } from "./api";

export function buscarDiasAgenda(inicio, quantidade = 14) {
  return apiGet(
    `/agenda/proximos-dias?inicio=${inicio}&quantidade=${quantidade}`
  );
}

export function buscarLimites() {
  return apiGet("/agenda/limites");
}

export function salvarLimite(dados, senhaProprietario) {
  return apiPut("/agenda/limites", dados, {
    "X-Senha-Proprietario": senhaProprietario,
  });
}

export function removerLimite(dia, senhaProprietario) {
  return apiDelete(`/agenda/limites/${dia}`, {
    "X-Senha-Proprietario": senhaProprietario,
  });
}
