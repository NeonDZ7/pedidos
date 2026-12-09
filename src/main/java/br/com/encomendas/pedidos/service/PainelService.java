
package br.com.encomendas.pedidos.service;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.encomendas.pedidos.dto.AlteracaoResponse;
import br.com.encomendas.pedidos.dto.PainelResponse;
import br.com.encomendas.pedidos.dto.PedidoResumoResponse;
import br.com.encomendas.pedidos.model.Pedido;
import br.com.encomendas.pedidos.model.enums.RespostaProducao;
import br.com.encomendas.pedidos.model.enums.StatusPedido;
import br.com.encomendas.pedidos.model.enums.TipoEntrega;
import br.com.encomendas.pedidos.repository.AlteracaoRepository;
import br.com.encomendas.pedidos.repository.PedidoRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PainelService {

    private final PedidoRepository pedidoRepository;
    private final AlteracaoRepository alteracaoRepository;
    private final AgendaService agendaService;

    @Transactional(readOnly = true)
    public PainelResponse montar() {
        int dias = agendaService.diasParaRisco();
        LocalDate hoje = LocalDate.now();

        List<AlteracaoResponse> pendentes = alteracaoRepository
                .findByRespostaProducaoOrderByFeitaEmAscIdAsc(RespostaProducao.PENDENTE).stream()
                .map(AlteracaoResponse::de)
                .toList();

        List<PedidoResumoResponse> emRisco = pedidoRepository
                .findByDataEntregaLessThanEqualAndStatusNotIn(
                        hoje.plusDays(dias),
                        List.of(StatusPedido.PRONTO, StatusPedido.ENTREGUE, StatusPedido.CANCELADO))
                .stream()
                .sorted(Comparator.comparing(Pedido::getDataEntrega))
                .map(pedido -> PedidoResumoResponse.de(pedido, dias))
                .toList();

        List<PedidoResumoResponse> aguardandoMaterial = pedidoRepository
                .findByStatus(StatusPedido.AGUARDANDO_MATERIAL, Sort.by("dataEntrega").ascending()).stream()
                .map(pedido -> PedidoResumoResponse.de(pedido, dias))
                .toList();

        List<PedidoResumoResponse> comSaldo = pedidoRepository.findByStatusNot(StatusPedido.CANCELADO).stream()
                .filter(pedido -> pedido.calcularSaldo().signum() > 0)
                .sorted(Comparator.comparing(Pedido::getDataEntrega))
                .map(pedido -> PedidoResumoResponse.de(pedido, dias))
                .toList();

        // O indicador "Entregas de hoje" não deve incluir pedidos de retirada.
        List<PedidoResumoResponse> entregasDeHoje = pedidoRepository
                .findByDataEntregaAndTipoEntregaAndStatusNot(
                        hoje, TipoEntrega.ENTREGA, StatusPedido.CANCELADO)
                .stream()
                .map(pedido -> PedidoResumoResponse.de(pedido, dias))
                .toList();

        return new PainelResponse(pendentes.size(), pendentes, emRisco, aguardandoMaterial, comSaldo, entregasDeHoje);
    }
}
