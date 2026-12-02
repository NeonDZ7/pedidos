package br.com.encomendas.pedidos.dto;

import br.com.encomendas.pedidos.model.Configuracao;

public record ConfiguracaoResponse(int limitePadraoEntregasPorDia, int diasParaRisco) {

    public static ConfiguracaoResponse de(Configuracao configuracao) {
        return new ConfiguracaoResponse(
                configuracao.getLimitePadraoEntregasPorDia(),
                configuracao.getDiasParaRisco());
    }
}