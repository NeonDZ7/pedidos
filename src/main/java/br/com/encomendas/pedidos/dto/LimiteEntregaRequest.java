package br.com.encomendas.pedidos.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record LimiteEntregaRequest(

        @NotNull(message = "O dia é obrigatório.")
        LocalDate dia,

        @NotNull(message = "O limite de entregas é obrigatório.")
        @Min(value = 0, message = "O limite de entregas não pode ser negativo.")
        Integer limiteEntregas) {
}