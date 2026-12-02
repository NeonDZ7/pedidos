package br.com.encomendas.pedidos.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.encomendas.pedidos.model.Pagamento;

public interface PagamentoRepository extends JpaRepository<Pagamento, Long> {

    List<Pagamento> findByPedidoIdOrderByDataPagamentoAscIdAsc(Long pedidoId);
}