package br.com.encomendas.pedidos.exception;

import java.time.LocalDate;

public class CapacidadeExcedidaException extends RegraNegocioException {

    private final LocalDate proximoDiaLivre;

    public CapacidadeExcedidaException(String mensagem, LocalDate proximoDiaLivre) {
        super(mensagem);
        this.proximoDiaLivre = proximoDiaLivre;
    }

    public LocalDate getProximoDiaLivre() {
        return proximoDiaLivre;
    }
}