package br.com.encomendas.pedidos.dto;

import br.com.encomendas.pedidos.model.enums.StatusPedido;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MudancaStatusRequest(

        @NotNull(message = "O novo status é obrigatório.")
        StatusPedido novoStatus,

        @Size(max = 300, message = "O motivo pode ter no máximo 300 caracteres.")
        String motivo) {
}