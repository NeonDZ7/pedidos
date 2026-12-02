package br.com.encomendas.pedidos.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.encomendas.pedidos.dto.ConfiguracaoRequest;
import br.com.encomendas.pedidos.dto.ConfiguracaoResponse;
import br.com.encomendas.pedidos.service.AgendaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/configuracao")
@RequiredArgsConstructor
public class ConfiguracaoController {

    private final AgendaService agendaService;

    @GetMapping
    public ConfiguracaoResponse buscar() {
        return agendaService.buscarConfiguracao();
    }

    @PutMapping
    public ConfiguracaoResponse atualizar(
            @Valid @RequestBody ConfiguracaoRequest request,
            @RequestHeader(name = "X-Senha-Proprietario", required = false) String senhaProprietario) {
        return agendaService.atualizarConfiguracao(request, senhaProprietario);
    }
}