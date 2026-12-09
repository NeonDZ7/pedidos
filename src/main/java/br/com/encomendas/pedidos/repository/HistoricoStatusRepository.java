package br.com.encomendas.pedidos.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.encomendas.pedidos.model.HistoricoStatus;

public interface HistoricoStatusRepository extends JpaRepository<HistoricoStatus, Long> {
}
