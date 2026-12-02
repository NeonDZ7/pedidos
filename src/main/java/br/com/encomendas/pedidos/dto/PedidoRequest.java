package br.com.encomendas.pedidos.dto;

import java.time.LocalDate;
import java.util.List;

import br.com.encomendas.pedidos.model.enums.CanalOrigem;
import br.com.encomendas.pedidos.model.enums.TipoEntrega;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PedidoRequest(

        @NotBlank(message = "O nome do cliente é obrigatório.")
        @Size(max = 120, message = "O nome do cliente pode ter no máximo 120 caracteres.")
        String nomeCliente,

        @NotBlank(message = "O contato do cliente é obrigatório.")
        @Size(max = 40, message = "O contato pode ter no máximo 40 caracteres.")
        String contatoCliente,

        @NotNull(message = "O canal de origem é obrigatório.")
        CanalOrigem canalOrigem,

        @NotNull(message = "A data de entrega é obrigatória.")
        LocalDate dataEntrega,

        @NotNull(message = "O tipo de entrega é obrigatório.")
        TipoEntrega tipoEntrega,

        @Valid
        EnderecoDto endereco,

        @Size(max = 500, message = "As observações podem ter no máximo 500 caracteres.")
        String observacoes,

        @NotEmpty(message = "O pedido precisa ter pelo menos um item.")
        @Valid
        List<ItemPedidoRequest> itens) {
}