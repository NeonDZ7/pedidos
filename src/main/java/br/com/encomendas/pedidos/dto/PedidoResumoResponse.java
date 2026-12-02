package br.com.encomendas.pedidos.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.EnumSet;
import java.util.Set;

import br.com.encomendas.pedidos.model.Alteracao;
import br.com.encomendas.pedidos.model.Pedido;
import br.com.encomendas.pedidos.model.enums.StatusPedido;
import br.com.encomendas.pedidos.model.enums.TipoEntrega;

public record PedidoResumoResponse(
        Long id,
        String nomeCliente,
        StatusPedido status,
        LocalDate dataEntrega,
        TipoEntrega tipoEntrega,
        BigDecimal valorTotal,
        BigDecimal saldo,
        boolean temAlteracaoPendente,
        boolean emRisco) {

    private static final Set<StatusPedido> SEM_RISCO =
            EnumSet.of(StatusPedido.PRONTO, StatusPedido.ENTREGUE, StatusPedido.CANCELADO);

    public static PedidoResumoResponse de(Pedido pedido, int diasParaRisco) {
        return new PedidoResumoResponse(
                pedido.getId(),
                pedido.getNomeCliente(),
                pedido.getStatus(),
                pedido.getDataEntrega(),
                pedido.getTipoEntrega(),
                pedido.calcularValorTotal(),
                pedido.calcularSaldo(),
                temAlteracaoPendente(pedido),
                estaEmRisco(pedido, diasParaRisco));
    }

    public static boolean temAlteracaoPendente(Pedido pedido) {
        return pedido.getAlteracoes().stream().anyMatch(Alteracao::estaPendente);
    }

    public static boolean estaEmRisco(Pedido pedido, int diasParaRisco) {
        return !SEM_RISCO.contains(pedido.getStatus())
                && !pedido.getDataEntrega().isAfter(LocalDate.now().plusDays(diasParaRisco));
    }
}