package br.com.encomendas.pedidos.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.encomendas.pedidos.dto.PedidoDetalheResponse;
import br.com.encomendas.pedidos.dto.PedidoRequest;
import br.com.encomendas.pedidos.dto.PedidoResumoResponse;
import br.com.encomendas.pedidos.model.enums.StatusPedido;
import br.com.encomendas.pedidos.service.PedidoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/pedidos")
@RequiredArgsConstructor
public class PedidoController {

    private final PedidoService pedidoService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoDetalheResponse criar(
            @Valid @RequestBody PedidoRequest request,
            @RequestHeader("X-Funcionario-Id") Long funcionarioId,
            @RequestHeader(name = "X-Senha-Proprietario", required = false) String senhaProprietario) {
        return pedidoService.criar(request, funcionarioId, senhaProprietario);
    }

    @GetMapping
    public List<PedidoResumoResponse> listar(
            @RequestParam(name = "status", required = false) StatusPedido status,
            @RequestParam(name = "busca", required = false) String busca) {
        return pedidoService.listar(status, busca);
    }

    @GetMapping("/{id}")
    public PedidoDetalheResponse detalhar(@PathVariable Long id) {
        return pedidoService.buscarDetalhe(id);
    }
}