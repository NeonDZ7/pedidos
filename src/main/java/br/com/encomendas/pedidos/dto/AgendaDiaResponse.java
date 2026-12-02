package br.com.encomendas.pedidos.dto;

import java.time.LocalDate;

public record AgendaDiaResponse(
        LocalDate dia,
        long pedidos,
        int limite,
        int vagas,
        boolean cheio,
        LocalDate proximoDiaLivre) {

    public AgendaDiaResponse comProximoDiaLivre(LocalDate proximo) {
        return new AgendaDiaResponse(dia, pedidos, limite, vagas, cheio, proximo);
    }
}