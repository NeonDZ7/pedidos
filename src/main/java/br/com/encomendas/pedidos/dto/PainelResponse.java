package br.com.encomendas.pedidos.dto;

import java.util.List;

public record PainelResponse(
        long alteracoesPendentes,
        List<AlteracaoResponse> pendentes,
        List<PedidoResumoResponse> emRisco,
        List<PedidoResumoResponse> aguardandoMaterial,
        List<PedidoResumoResponse> comSaldoAReceber,
        List<PedidoResumoResponse> entregasDeHoje) {
}