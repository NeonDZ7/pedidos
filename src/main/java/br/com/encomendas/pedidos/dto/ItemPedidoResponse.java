package br.com.encomendas.pedidos.dto;

import java.math.BigDecimal;

import br.com.encomendas.pedidos.model.ItemPedido;

public record ItemPedidoResponse(
        Long id,
        Long produtoId,
        String produtoNome,
        int quantidade,
        String personalizacao,
        BigDecimal valorUnitario,
        BigDecimal subtotal) {

    public static ItemPedidoResponse de(ItemPedido item) {
        return new ItemPedidoResponse(
                item.getId(),
                item.getProduto().getId(),
                item.getProduto().getNome(),
                item.getQuantidade(),
                item.getPersonalizacao(),
                item.getValorUnitario(),
                item.calcularSubtotal());
    }
}