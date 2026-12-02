package br.com.encomendas.pedidos.service;

import java.time.LocalDateTime;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.encomendas.pedidos.dto.AlteracaoResponse;
import br.com.encomendas.pedidos.dto.RespostaAlteracaoRequest;
import br.com.encomendas.pedidos.exception.RecursoNaoEncontradoException;
import br.com.encomendas.pedidos.exception.RegraNegocioException;
import br.com.encomendas.pedidos.model.Alteracao;
import br.com.encomendas.pedidos.model.Funcionario;
import br.com.encomendas.pedidos.model.Pedido;
import br.com.encomendas.pedidos.model.enums.RespostaProducao;
import br.com.encomendas.pedidos.model.enums.StatusPedido;
import br.com.encomendas.pedidos.repository.AlteracaoRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AlteracaoService {

    private static final Set<StatusPedido> STATUS_COM_PRODUCAO = EnumSet.of(
            StatusPedido.CONFIRMADO,
            StatusPedido.EM_PRODUCAO,
            StatusPedido.AGUARDANDO_MATERIAL,
            StatusPedido.PRONTO);

    private final AlteracaoRepository alteracaoRepository;
    private final FuncionarioService funcionarioService;

    @Transactional
    public void registrar(
            Pedido pedido, Funcionario funcionario, String descricao, String antes, String depois,
            boolean afetaProducao) {
        Alteracao alteracao = new Alteracao();
        alteracao.setPedido(pedido);
        alteracao.setDescricao(Formatacao.cortar(descricao, 200));
        alteracao.setValorAntes(Formatacao.cortar(antes, 500));
        alteracao.setValorDepois(Formatacao.cortar(depois, 500));
        alteracao.setAfetaProducao(afetaProducao);
        alteracao.setFeitaPor(funcionario);
        if (afetaProducao && STATUS_COM_PRODUCAO.contains(pedido.getStatus())) {
            alteracao.setRespostaProducao(RespostaProducao.PENDENTE);
        }
        alteracaoRepository.save(alteracao);
        pedido.getAlteracoes().add(alteracao);
    }

    @Transactional
    public AlteracaoResponse responder(Long alteracaoId, RespostaAlteracaoRequest request, Long funcionarioId) {
        Alteracao alteracao = alteracaoRepository.findById(alteracaoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Alteração " + alteracaoId + " não encontrada."));
        if (!alteracao.estaPendente()) {
            throw new RegraNegocioException("Esta alteração não está aguardando resposta.");
        }
        if (request.resposta() == RespostaProducao.PENDENTE) {
            throw new RegraNegocioException("Responda \"consigo atender\" ou \"não consigo\".");
        }
        Funcionario funcionario = funcionarioService.buscarEntidade(funcionarioId);
        alteracao.setRespostaProducao(request.resposta());
        alteracao.setRespondidaPor(funcionario);
        alteracao.setRespondidaEm(LocalDateTime.now());
        return AlteracaoResponse.de(alteracao);
    }

    @Transactional(readOnly = true)
    public List<AlteracaoResponse> listarPendentes() {
        return alteracaoRepository.findByRespostaProducaoOrderByFeitaEmAscIdAsc(RespostaProducao.PENDENTE).stream()
                .map(AlteracaoResponse::de)
                .toList();
    }
}