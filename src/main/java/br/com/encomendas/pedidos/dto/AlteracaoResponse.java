package br.com.encomendas.pedidos.dto;

import java.time.LocalDateTime;

import br.com.encomendas.pedidos.model.Alteracao;
import br.com.encomendas.pedidos.model.enums.RespostaProducao;

public record AlteracaoResponse(
        Long id,
        Long pedidoId,
        String nomeCliente,
        String descricao,
        String valorAntes,
        String valorDepois,
        boolean afetaProducao,
        String feitaPor,
        LocalDateTime feitaEm,
        RespostaProducao respostaProducao,
        String respondidaPor,
        LocalDateTime respondidaEm) {

    public static AlteracaoResponse de(Alteracao alteracao) {
        return new AlteracaoResponse(
                alteracao.getId(),
                alteracao.getPedido().getId(),
                alteracao.getPedido().getNomeCliente(),
                alteracao.getDescricao(),
                alteracao.getValorAntes(),
                alteracao.getValorDepois(),
                alteracao.isAfetaProducao(),
                alteracao.getFeitaPor().getNome(),
                alteracao.getFeitaEm(),
                alteracao.getRespostaProducao(),
                alteracao.getRespondidaPor() == null ? null : alteracao.getRespondidaPor().getNome(),
                alteracao.getRespondidaEm());
    }
}