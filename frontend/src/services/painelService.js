import { apiGet } from "./api";

export function buscarPainel() {
  return apiGet("/painel");
}
