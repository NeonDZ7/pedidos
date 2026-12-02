package br.com.encomendas.pedidos.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.encomendas.pedidos.dto.AlteracaoResponse;
import br.com.encomendas.pedidos.dto.RespostaAlteracaoRequest;
import br.com.encomendas.pedidos.service.AlteracaoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/alteracoes")
@RequiredArgsConstructor
public class AlteracaoController {

    private final AlteracaoService alteracaoService;

    @GetMapping("/pendentes")
    public List<AlteracaoResponse> listarPendentes() {
        return alteracaoService.listarPendentes();
    }

    @PostMapping("/{id}/resposta")
    public AlteracaoResponse responder(
            @PathVariable Long id,
            @Valid @RequestBody RespostaAlteracaoRequest request,
            @RequestHeader("X-Funcionario-Id") Long funcionarioId) {
        return alteracaoService.responder(id, request, funcionarioId);
    }
}