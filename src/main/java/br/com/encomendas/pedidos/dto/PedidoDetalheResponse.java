package br.com.encomendas.pedidos.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import br.com.encomendas.pedidos.model.Pedido;
import br.com.encomendas.pedidos.model.enums.CanalOrigem;
import br.com.encomendas.pedidos.model.enums.StatusPedido;
import br.com.encomendas.pedidos.model.enums.TipoEntrega;

public record PedidoDetalheResponse(
        Long id,
        String nomeCliente,
        String contatoCliente,
        CanalOrigem canalOrigem,
        StatusPedido status,
        LocalDate dataEntrega,
        TipoEntrega tipoEntrega,
        EnderecoDto endereco,
        String observacoes,
        String registradoPor,
        LocalDateTime criadoEm,
        List<ItemPedidoResponse> itens,
        List<PagamentoResponse> pagamentos,
        List<AlteracaoResponse> alteracoes,
        List<HistoricoStatusResponse> historico,
        BigDecimal valorTotal,
        BigDecimal totalPago,
        BigDecimal saldo,
        boolean temAlteracaoPendente,
        boolean emRisco) {

    public static PedidoDetalheResponse de(Pedido pedido, int diasParaRisco) {
        return new PedidoDetalheResponse(
                pedido.getId(),
                pedido.getNomeCliente(),
                pedido.getContatoCliente(),
                pedido.getCanalOrigem(),
                pedido.getStatus(),
                pedido.getDataEntrega(),
                pedido.getTipoEntrega(),
                EnderecoDto.de(pedido.getEndereco()),
                pedido.getObservacoes(),
                pedido.getRegistradoPor().getNome(),
                pedido.getCriadoEm(),
                pedido.getItens().stream().map(ItemPedidoResponse::de).toList(),
                pedido.getPagamentos().stream().map(PagamentoResponse::de).toList(),
                pedido.getAlteracoes().stream().map(AlteracaoResponse::de).toList(),
                pedido.getHistorico().stream().map(HistoricoStatusResponse::de).toList(),
                pedido.calcularValorTotal(),
                pedido.calcularTotalPago(),
                pedido.calcularSaldo(),
                PedidoResumoResponse.temAlteracaoPendente(pedido),
                PedidoResumoResponse.estaEmRisco(pedido, diasParaRisco));
    }
}
