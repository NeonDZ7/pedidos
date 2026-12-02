package br.com.encomendas.pedidos.dto;

import java.time.LocalDate;

import br.com.encomendas.pedidos.model.enums.TipoEntrega;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;

public record PedidoAtualizacaoRequest(

        @Size(max = 120, message = "O nome do cliente pode ter no máximo 120 caracteres.")
        String nomeCliente,

        @Size(max = 40, message = "O contato pode ter no máximo 40 caracteres.")
        String contatoCliente,

        LocalDate dataEntrega,

        TipoEntrega tipoEntrega,

        @Valid
        EnderecoDto endereco,

        @Size(max = 500, message = "As observações podem ter no máximo 500 caracteres.")
        String observacoes) {
}