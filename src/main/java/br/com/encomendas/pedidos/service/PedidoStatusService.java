package br.com.encomendas.pedidos.service;

import java.math.BigDecimal;
import java.time.LocalDate;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.encomendas.pedidos.dto.MudancaStatusRequest;
import br.com.encomendas.pedidos.dto.PedidoDetalheResponse;
import br.com.encomendas.pedidos.exception.RegraNegocioException;
import br.com.encomendas.pedidos.model.Funcionario;
import br.com.encomendas.pedidos.model.HistoricoStatus;
import br.com.encomendas.pedidos.model.Pedido;
import br.com.encomendas.pedidos.model.enums.RespostaProducao;
import br.com.encomendas.pedidos.model.enums.StatusPedido;
import br.com.encomendas.pedidos.repository.AlteracaoRepository;
import br.com.encomendas.pedidos.repository.HistoricoStatusRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PedidoStatusService {

    private final PedidoService pedidoService;
    private final FuncionarioService funcionarioService;
    private final AutorizacaoService autorizacaoService;
    private final AlteracaoRepository alteracaoRepository;
    private final HistoricoStatusRepository historicoStatusRepository;

    @Transactional
    public PedidoDetalheResponse mudarStatus(
            Long pedidoId, MudancaStatusRequest request, Long funcionarioId, String senhaProprietario) {
        Pedido pedido = pedidoService.buscarEntidade(pedidoId);
        Funcionario funcionario = funcionarioService.buscarEntidade(funcionarioId);
        StatusPedido atual = pedido.getStatus();
        StatusPedido novo = request.novoStatus();
        String motivo = Formatacao.textoOuNulo(request.motivo());

        if (!atual.podeIrPara(novo)) {
            throw new RegraNegocioException("Não é possível mudar o pedido de " + atual + " para " + novo + ".");
        }

        switch (novo) {
            case CONFIRMADO -> validarPedidoCompleto(pedido);
            case EM_PRODUCAO, PRONTO -> exigirSemAlteracaoPendente(pedido);
            case ENTREGUE -> exigirPagamentoOuLiberacao(pedido, motivo, senhaProprietario);
            case CANCELADO -> {
                if (motivo == null) {
                    throw new RegraNegocioException("Informe o motivo do cancelamento.");
                }
            }
            default -> {
            }
        }

        pedido.setStatus(novo);

        HistoricoStatus historico = new HistoricoStatus();
        historico.setPedido(pedido);
        historico.setStatusAnterior(atual);
        historico.setStatusNovo(novo);
        historico.setFeitoPor(funcionario);
        historico.setMotivo(motivo);
        historicoStatusRepository.save(historico);
        pedido.getHistorico().add(historico);

        return pedidoService.detalhar(pedido);
    }

    private void validarPedidoCompleto(Pedido pedido) {
        if (pedido.getItens().isEmpty() || pedido.calcularValorTotal().signum() <= 0) {
            throw new RegraNegocioException("Para confirmar, o pedido precisa ter itens e valor total maior que zero.");
        }
        if (pedido.getDataEntrega().isBefore(LocalDate.now())) {
            throw new RegraNegocioException("A data de entrega já passou. Atualize a data antes de confirmar.");
        }
    }

    private void exigirSemAlteracaoPendente(Pedido pedido) {
        if (alteracaoRepository.existsByPedidoIdAndRespostaProducao(pedido.getId(), RespostaProducao.PENDENTE)) {
            throw new RegraNegocioException(
                    "Há uma alteração aguardando a resposta da produção. Responda antes de continuar.");
        }
    }

    private void exigirPagamentoOuLiberacao(Pedido pedido, String motivo, String senhaProprietario) {
        BigDecimal saldo = pedido.calcularSaldo();
        if (saldo.signum() <= 0) {
            return;
        }
        if (senhaProprietario == null || senhaProprietario.isBlank()) {
            throw new RegraNegocioException("Há saldo a receber de " + Formatacao.dinheiro(saldo)
                    + ". Registre o pagamento ou peça a liberação do proprietário.");
        }
        autorizacaoService.exigirSenhaDoProprietario(senhaProprietario);
        if (motivo == null) {
            throw new RegraNegocioException("Informe o motivo da liberação da entrega com saldo.");
        }
    }
}