package br.com.encomendas.pedidos.dto;

import java.time.LocalDateTime;

import br.com.encomendas.pedidos.model.HistoricoStatus;
import br.com.encomendas.pedidos.model.enums.StatusPedido;

public record HistoricoStatusResponse(
        Long id,
        StatusPedido statusAnterior,
        StatusPedido statusNovo,
        String feitoPor,
        LocalDateTime dataHora,
        String motivo) {

    public static HistoricoStatusResponse de(HistoricoStatus historico) {
        return new HistoricoStatusResponse(
                historico.getId(),
                historico.getStatusAnterior(),
                historico.getStatusNovo(),
                historico.getFeitoPor().getNome(),
                historico.getDataHora(),
                historico.getMotivo());
    }
}