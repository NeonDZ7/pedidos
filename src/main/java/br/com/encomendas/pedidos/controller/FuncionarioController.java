package br.com.encomendas.pedidos.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.encomendas.pedidos.dto.FuncionarioRequest;
import br.com.encomendas.pedidos.dto.FuncionarioResponse;
import br.com.encomendas.pedidos.service.FuncionarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/funcionarios")
@RequiredArgsConstructor
public class FuncionarioController {

    private final FuncionarioService funcionarioService;

    @GetMapping
    public List<FuncionarioResponse> listar() {
        return funcionarioService.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public FuncionarioResponse criar(
            @Valid @RequestBody FuncionarioRequest request,
            @RequestHeader(name = "X-Senha-Proprietario", required = false) String senhaProprietario) {
        return funcionarioService.criar(request, senhaProprietario);
    }
}