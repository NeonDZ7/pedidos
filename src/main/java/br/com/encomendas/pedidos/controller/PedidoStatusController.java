package br.com.encomendas.pedidos.controller;

import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.encomendas.pedidos.dto.MudancaStatusRequest;
import br.com.encomendas.pedidos.dto.PedidoDetalheResponse;
import br.com.encomendas.pedidos.service.PedidoStatusService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/pedidos")
@RequiredArgsConstructor
public class PedidoStatusController {

    private final PedidoStatusService pedidoStatusService;

    @PatchMapping("/{id}/status")
    public PedidoDetalheResponse mudarStatus(
            @PathVariable Long id,
            @Valid @RequestBody MudancaStatusRequest request,
            @RequestHeader("X-Funcionario-Id") Long funcionarioId,
            @RequestHeader(name = "X-Senha-Proprietario", required = false) String senhaProprietario) {
        return pedidoStatusService.mudarStatus(id, request, funcionarioId, senhaProprietario);
    }
}