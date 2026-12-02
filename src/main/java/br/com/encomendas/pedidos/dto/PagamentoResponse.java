package br.com.encomendas.pedidos.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import br.com.encomendas.pedidos.model.Pagamento;
import br.com.encomendas.pedidos.model.enums.FormaPagamento;
import br.com.encomendas.pedidos.model.enums.TipoPagamento;

public record PagamentoResponse(
        Long id,
        BigDecimal valor,
        LocalDate dataPagamento,
        FormaPagamento forma,
        TipoPagamento tipo,
        String registradoPor) {

    public static PagamentoResponse de(Pagamento pagamento) {
        return new PagamentoResponse(
                pagamento.getId(),
                pagamento.getValor(),
                pagamento.getDataPagamento(),
                pagamento.getForma(),
                pagamento.getTipo(),
                pagamento.getRegistradoPor().getNome());
    }
}