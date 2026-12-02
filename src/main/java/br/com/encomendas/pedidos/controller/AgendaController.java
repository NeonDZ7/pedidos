package br.com.encomendas.pedidos.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.encomendas.pedidos.dto.AgendaDiaResponse;
import br.com.encomendas.pedidos.dto.LimiteEntregaRequest;
import br.com.encomendas.pedidos.dto.LimiteEntregaResponse;
import br.com.encomendas.pedidos.service.AgendaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/agenda")
@RequiredArgsConstructor
public class AgendaController {

    private final AgendaService agendaService;

    @GetMapping("/dia")
    public AgendaDiaResponse consultarDia(
            @RequestParam("data") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data) {
        return agendaService.consultarDia(data);
    }

    @GetMapping("/proximos-dias")
    public List<AgendaDiaResponse> proximosDias(
            @RequestParam(name = "inicio", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam(name = "quantidade", defaultValue = "14") int quantidade) {
        LocalDate primeiro = inicio != null ? inicio : LocalDate.now();
        int total = Math.min(Math.max(quantidade, 1), 60);
        return agendaService.listarProximosDias(primeiro, total);
    }

    @GetMapping("/limites")
    public List<LimiteEntregaResponse> listarLimites() {
        return agendaService.listarLimites();
    }

    @PutMapping("/limites")
    public LimiteEntregaResponse definirLimite(
            @Valid @RequestBody LimiteEntregaRequest request,
            @RequestHeader(name = "X-Senha-Proprietario", required = false) String senhaProprietario) {
        return agendaService.definirLimite(request, senhaProprietario);
    }

    @DeleteMapping("/limites/{dia}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removerLimite(
            @PathVariable("dia") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dia,
            @RequestHeader(name = "X-Senha-Proprietario", required = false) String senhaProprietario) {
        agendaService.removerLimite(dia, senhaProprietario);
    }
}