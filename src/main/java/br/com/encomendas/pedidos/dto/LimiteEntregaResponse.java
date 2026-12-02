package br.com.encomendas.pedidos.dto;

import java.time.LocalDate;

import br.com.encomendas.pedidos.model.LimiteEntrega;

public record LimiteEntregaResponse(Long id, LocalDate dia, int limiteEntregas) {

    public static LimiteEntregaResponse de(LimiteEntrega limite) {
        return new LimiteEntregaResponse(limite.getId(), limite.getDia(), limite.getLimiteEntregas());
    }
}