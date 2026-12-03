import { apiGet } from "./api";

export function buscarFuncionarios() {
  return apiGet("/funcionarios");
}
