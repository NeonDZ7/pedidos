import { apiGet, apiPost } from "./api";

export function buscarPagamentos(pedidoId) {
  return apiGet(`/pedidos/${pedidoId}/pagamentos`);
}

export function registrarPagamento(pedidoId, dados, funcionarioId) {
  return apiPost(
    `/pedidos/${pedidoId}/pagamentos`,
    dados,
    { "X-Funcionario-Id": funcionarioId }
  );
}
