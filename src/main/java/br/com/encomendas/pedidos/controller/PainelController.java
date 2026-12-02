package br.com.encomendas.pedidos.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.encomendas.pedidos.dto.PainelResponse;
import br.com.encomendas.pedidos.service.PainelService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/painel")
@RequiredArgsConstructor
public class PainelController {

    private final PainelService painelService;

    @GetMapping
    public PainelResponse montar() {
        return painelService.montar();
    }
}