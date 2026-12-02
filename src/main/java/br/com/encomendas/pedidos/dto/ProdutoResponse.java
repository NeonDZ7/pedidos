package br.com.encomendas.pedidos.dto;

import java.math.BigDecimal;

import br.com.encomendas.pedidos.model.Produto;

public record ProdutoResponse(Long id, String nome, BigDecimal precoBase, boolean ativo) {

    public static ProdutoResponse de(Produto produto) {
        return new ProdutoResponse(
                produto.getId(),
                produto.getNome(),
                produto.getPrecoBase(),
                produto.isAtivo());
    }
}