package br.com.encomendas.pedidos.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ItemPedidoRequest(

        @NotNull(message = "O produto é obrigatório.")
        Long produtoId,

        @NotNull(message = "A quantidade é obrigatória.")
        @Min(value = 1, message = "A quantidade deve ser de pelo menos 1.")
        Integer quantidade,

        @Size(max = 500, message = "A personalização pode ter no máximo 500 caracteres.")
        String personalizacao,

        @DecimalMin(value = "0.00", message = "O valor unitário não pode ser negativo.")
        @Digits(integer = 8, fraction = 2, message = "O valor unitário deve ter no máximo 2 casas decimais.")
        BigDecimal valorUnitario) {
}