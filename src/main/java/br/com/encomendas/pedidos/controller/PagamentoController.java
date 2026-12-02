package br.com.encomendas.pedidos.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.encomendas.pedidos.dto.PagamentoRequest;
import br.com.encomendas.pedidos.dto.PagamentoResponse;
import br.com.encomendas.pedidos.dto.PedidoDetalheResponse;
import br.com.encomendas.pedidos.service.PagamentoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/pedidos/{pedidoId}/pagamentos")
@RequiredArgsConstructor
public class PagamentoController {

    private final PagamentoService pagamentoService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoDetalheResponse registrar(
            @PathVariable Long pedidoId,
            @Valid @RequestBody PagamentoRequest request,
            @RequestHeader("X-Funcionario-Id") Long funcionarioId) {
        return pagamentoService.registrar(pedidoId, request, funcionarioId);
    }

    @GetMapping
    public List<PagamentoResponse> listar(@PathVariable Long pedidoId) {
        return pagamentoService.listar(pedidoId);
    }
}