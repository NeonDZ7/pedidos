
import { apiGet, apiPost } from "./api";

export function buscarPedidos() {
  return apiGet("/pedidos");
}

export function buscarPedidoPorId(id) {
  return apiGet(`/pedidos/${id}`);
}

export function criarPedido(dados, funcionarioId) {
  return apiPost("/pedidos", dados, {
    "X-Funcionario-Id": funcionarioId,
  });
}
