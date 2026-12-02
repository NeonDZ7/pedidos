package br.com.encomendas.pedidos.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.encomendas.pedidos.dto.PagamentoRequest;
import br.com.encomendas.pedidos.dto.PagamentoResponse;
import br.com.encomendas.pedidos.dto.PedidoDetalheResponse;
import br.com.encomendas.pedidos.exception.RegraNegocioException;
import br.com.encomendas.pedidos.model.Funcionario;
import br.com.encomendas.pedidos.model.Pagamento;
import br.com.encomendas.pedidos.model.Pedido;
import br.com.encomendas.pedidos.model.enums.StatusPedido;
import br.com.encomendas.pedidos.repository.PagamentoRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PagamentoService {

    private final PagamentoRepository pagamentoRepository;
    private final PedidoService pedidoService;
    private final FuncionarioService funcionarioService;

    @Transactional
    public PedidoDetalheResponse registrar(Long pedidoId, PagamentoRequest request, Long funcionarioId) {
        Pedido pedido = pedidoService.buscarEntidade(pedidoId);
        Funcionario funcionario = funcionarioService.buscarEntidade(funcionarioId);

        if (pedido.getStatus() == StatusPedido.CANCELADO) {
            throw new RegraNegocioException("Pedido cancelado não recebe pagamento.");
        }

        BigDecimal valor = request.valor().setScale(2, RoundingMode.HALF_UP);
        if (valor.signum() == 0) {
            throw new RegraNegocioException("O valor do pagamento não pode ser zero.");
        }

        LocalDate data = request.dataPagamento() != null ? request.dataPagamento() : LocalDate.now();
        if (data.isAfter(LocalDate.now())) {
            throw new RegraNegocioException("A data do pagamento não pode ser futura.");
        }

        if (valor.signum() > 0) {
            BigDecimal saldo = pedido.calcularSaldo();
            if (valor.compareTo(saldo) > 0) {
                throw new RegraNegocioException("O valor (" + Formatacao.dinheiro(valor)
                        + ") é maior que o saldo a pagar (" + Formatacao.dinheiro(saldo.max(BigDecimal.ZERO)) + ").");
            }
        } else if (pedido.calcularTotalPago().add(valor).signum() < 0) {
            throw new RegraNegocioException("O estorno é maior que o total já pago.");
        }

        Pagamento pagamento = new Pagamento();
        pagamento.setPedido(pedido);
        pagamento.setValor(valor);
        pagamento.setDataPagamento(data);
        pagamento.setForma(request.forma());
        pagamento.setTipo(request.tipo());
        pagamento.setRegistradoPor(funcionario);
        pagamentoRepository.save(pagamento);
        pedido.getPagamentos().add(pagamento);

        return pedidoService.detalhar(pedido);
    }

    @Transactional(readOnly = true)
    public List<PagamentoResponse> listar(Long pedidoId) {
        pedidoService.buscarEntidade(pedidoId);
        return pagamentoRepository.findByPedidoIdOrderByDataPagamentoAscIdAsc(pedidoId).stream()
                .map(PagamentoResponse::de)
                .toList();
    }
}