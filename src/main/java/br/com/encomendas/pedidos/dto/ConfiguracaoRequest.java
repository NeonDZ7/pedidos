package br.com.encomendas.pedidos.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ConfiguracaoRequest(

        @NotNull(message = "O limite padrão de entregas por dia é obrigatório.")
        @Min(value = 1, message = "O limite padrão deve ser de pelo menos 1 entrega por dia.")
        Integer limitePadraoEntregasPorDia,

        @NotNull(message = "A quantidade de dias para risco é obrigatória.")
        @Min(value = 0, message = "A quantidade de dias para risco não pode ser negativa.")
        Integer diasParaRisco) {
}