package br.com.encomendas.pedidos.dto;

import br.com.encomendas.pedidos.model.enums.FuncaoFuncionario;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record FuncionarioRequest(

        @NotBlank(message = "O nome é obrigatório.")
        @Size(max = 120, message = "O nome pode ter no máximo 120 caracteres.")
        String nome,

        @NotNull(message = "A função é obrigatória.")
        FuncaoFuncionario funcao) {
}