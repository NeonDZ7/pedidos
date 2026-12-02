package br.com.encomendas.pedidos.dto;

import br.com.encomendas.pedidos.model.enums.RespostaProducao;
import jakarta.validation.constraints.NotNull;

public record RespostaAlteracaoRequest(

        @NotNull(message = "A resposta é obrigatória.")
        RespostaProducao resposta) {
}