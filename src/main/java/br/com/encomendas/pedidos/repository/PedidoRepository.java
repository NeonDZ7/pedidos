package br.com.encomendas.pedidos.repository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import br.com.encomendas.pedidos.model.Pedido;
import br.com.encomendas.pedidos.model.enums.StatusPedido;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    List<Pedido> findByStatus(StatusPedido status, Sort sort);

    List<Pedido> findByNomeClienteContainingIgnoreCase(String nome, Sort sort);

    List<Pedido> findByStatusAndNomeClienteContainingIgnoreCase(StatusPedido status, String nome, Sort sort);

    List<Pedido> findByStatusNot(StatusPedido status);

    long countByDataEntregaAndStatusNot(LocalDate dataEntrega, StatusPedido status);

    List<Pedido> findByDataEntregaAndStatusNot(LocalDate dataEntrega, StatusPedido status);

    List<Pedido> findByDataEntregaBetweenAndStatusNot(LocalDate inicio, LocalDate fim, StatusPedido status);

    List<Pedido> findByDataEntregaLessThanEqualAndStatusNotIn(LocalDate limite, Collection<StatusPedido> status);
}