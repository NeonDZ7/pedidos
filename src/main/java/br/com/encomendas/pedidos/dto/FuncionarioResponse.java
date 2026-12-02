package br.com.encomendas.pedidos.dto;

import br.com.encomendas.pedidos.model.Funcionario;
import br.com.encomendas.pedidos.model.enums.FuncaoFuncionario;

public record FuncionarioResponse(Long id, String nome, FuncaoFuncionario funcao) {

    public static FuncionarioResponse de(Funcionario funcionario) {
        return new FuncionarioResponse(funcionario.getId(), funcionario.getNome(), funcionario.getFuncao());
    }
}