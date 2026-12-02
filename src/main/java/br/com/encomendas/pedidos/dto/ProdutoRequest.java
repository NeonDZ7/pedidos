package br.com.encomendas.pedidos.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProdutoRequest(

        @NotBlank(message = "O nome é obrigatório.")
        @Size(max = 120, message = "O nome pode ter no máximo 120 caracteres.")
        String nome,

        @NotNull(message = "O preço base é obrigatório.")
        @DecimalMin(value = "0.00", message = "O preço base não pode ser negativo.")
        @Digits(integer = 8, fraction = 2, message = "O preço base deve ter no máximo 2 casas decimais.")
        BigDecimal precoBase,

        Boolean ativo) {
}