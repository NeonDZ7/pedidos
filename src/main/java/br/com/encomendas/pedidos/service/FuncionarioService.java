package br.com.encomendas.pedidos.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.encomendas.pedidos.dto.FuncionarioRequest;
import br.com.encomendas.pedidos.dto.FuncionarioResponse;
import br.com.encomendas.pedidos.exception.RecursoNaoEncontradoException;
import br.com.encomendas.pedidos.model.Funcionario;
import br.com.encomendas.pedidos.repository.FuncionarioRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FuncionarioService {

    private final FuncionarioRepository funcionarioRepository;
    private final AutorizacaoService autorizacaoService;

    @Transactional(readOnly = true)
    public List<FuncionarioResponse> listar() {
        return funcionarioRepository.findAllByOrderByNomeAsc().stream()
                .map(FuncionarioResponse::de)
                .toList();
    }

    @Transactional
    public FuncionarioResponse criar(FuncionarioRequest request, String senhaProprietario) {
        autorizacaoService.exigirSenhaDoProprietario(senhaProprietario);
        Funcionario funcionario = new Funcionario();
        funcionario.setNome(request.nome().trim());
        funcionario.setFuncao(request.funcao());
        return FuncionarioResponse.de(funcionarioRepository.save(funcionario));
    }

    @Transactional(readOnly = true)
    public Funcionario buscarEntidade(Long id) {
        return funcionarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Funcionário " + id + " não encontrado."));
    }
}