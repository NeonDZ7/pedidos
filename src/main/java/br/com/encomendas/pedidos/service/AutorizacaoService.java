package br.com.encomendas.pedidos.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import br.com.encomendas.pedidos.exception.AcessoNegadoException;

@Service
public class AutorizacaoService {

    private final String senhaProprietario;

    public AutorizacaoService(@Value("${app.senha-proprietario}") String senhaProprietario) {
        this.senhaProprietario = senhaProprietario;
    }

    public boolean senhaValida(String senhaInformada) {
        if (senhaInformada == null || senhaInformada.isBlank()) {
            return false;
        }
        return MessageDigest.isEqual(
                senhaInformada.getBytes(StandardCharsets.UTF_8),
                senhaProprietario.getBytes(StandardCharsets.UTF_8));
    }

    public void exigirSenhaDoProprietario(String senhaInformada) {
        if (!senhaValida(senhaInformada)) {
            throw new AcessoNegadoException("Esta ação exige a senha do proprietário.");
        }
    }
}