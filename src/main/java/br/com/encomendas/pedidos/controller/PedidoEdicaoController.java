package br.com.encomendas.pedidos.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.encomendas.pedidos.dto.ItemPedidoAtualizacaoRequest;
import br.com.encomendas.pedidos.dto.ItemPedidoRequest;
import br.com.encomendas.pedidos.dto.PedidoAtualizacaoRequest;
import br.com.encomendas.pedidos.dto.PedidoDetalheResponse;
import br.com.encomendas.pedidos.service.PedidoEdicaoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/pedidos")
@RequiredArgsConstructor
public class PedidoEdicaoController {

    private final PedidoEdicaoService pedidoEdicaoService;

    @PutMapping("/{id}")
    public PedidoDetalheResponse atualizar(
            @PathVariable Long id,
            @Valid @RequestBody PedidoAtualizacaoRequest request,
            @RequestHeader("X-Funcionario-Id") Long funcionarioId,
            @RequestHeader(name = "X-Senha-Proprietario", required = false) String senhaProprietario) {
        return pedidoEdicaoService.atualizar(id, request, funcionarioId, senhaProprietario);
    }

    @PostMapping("/{id}/itens")
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoDetalheResponse adicionarItem(
            @PathVariable Long id,
            @Valid @RequestBody ItemPedidoRequest request,
            @RequestHeader("X-Funcionario-Id") Long funcionarioId) {
        return pedidoEdicaoService.adicionarItem(id, request, funcionarioId);
    }

    @PutMapping("/{id}/itens/{itemId}")
    public PedidoDetalheResponse atualizarItem(
            @PathVariable Long id,
            @PathVariable Long itemId,
            @Valid @RequestBody ItemPedidoAtualizacaoRequest request,
            @RequestHeader("X-Funcionario-Id") Long funcionarioId) {
        return pedidoEdicaoService.atualizarItem(id, itemId, request, funcionarioId);
    }

    @DeleteMapping("/{id}/itens/{itemId}")
    public PedidoDetalheResponse removerItem(
            @PathVariable Long id,
            @PathVariable Long itemId,
            @RequestHeader("X-Funcionario-Id") Long funcionarioId) {
        return pedidoEdicaoService.removerItem(id, itemId, funcionarioId);
    }
}