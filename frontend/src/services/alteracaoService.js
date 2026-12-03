import { apiGet, apiPost } from "./api";

export function buscarAlteracoesPendentes() {
  return apiGet("/alteracoes/pendentes");
}

export function responderAlteracao(id, resposta, funcionarioId) {
  return apiPost(
    `/alteracoes/${id}/resposta`,
    { resposta },
    { "X-Funcionario-Id": funcionarioId }
  );
}
