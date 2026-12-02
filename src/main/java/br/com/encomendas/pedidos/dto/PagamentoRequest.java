package br.com.encomendas.pedidos.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import br.com.encomendas.pedidos.model.enums.FormaPagamento;
import br.com.encomendas.pedidos.model.enums.TipoPagamento;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

public record PagamentoRequest(

        @NotNull(message = "O valor é obrigatório.")
        @Digits(integer = 8, fraction = 2, message = "O valor deve ter no máximo 2 casas decimais.")
        BigDecimal valor,

        LocalDate dataPagamento,

        @NotNull(message = "A forma de pagamento é obrigatória.")
        FormaPagamento forma,

        @NotNull(message = "O tipo de pagamento é obrigatório.")
        TipoPagamento tipo) {
}