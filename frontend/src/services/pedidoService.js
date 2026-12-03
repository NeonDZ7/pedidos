import { apiGet } from "./api";

export function buscarPedidos() {
  return apiGet("/pedidos");
}
