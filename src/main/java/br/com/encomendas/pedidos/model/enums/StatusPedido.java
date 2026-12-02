package br.com.encomendas.pedidos.model.enums;

public enum StatusPedido {
    RECEBIDO,
    CONFIRMADO,
    EM_PRODUCAO,
    AGUARDANDO_MATERIAL,
    PRONTO,
    ENTREGUE,
    CANCELADO;

    public boolean podeIrPara(StatusPedido novo) {
        return switch (this) {
            case RECEBIDO -> novo == CONFIRMADO || novo == CANCELADO;
            case CONFIRMADO -> novo == EM_PRODUCAO || novo == CANCELADO;
            case EM_PRODUCAO -> novo == AGUARDANDO_MATERIAL || novo == PRONTO || novo == CANCELADO;
            case AGUARDANDO_MATERIAL -> novo == EM_PRODUCAO || novo == CANCELADO;
            case PRONTO -> novo == ENTREGUE || novo == EM_PRODUCAO || novo == CANCELADO;
            case ENTREGUE, CANCELADO -> false;
        };
    }
}