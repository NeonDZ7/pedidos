package br.com.encomendas.pedidos.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.encomendas.pedidos.model.LimiteEntrega;

public interface LimiteEntregaRepository extends JpaRepository<LimiteEntrega, Long> {

    Optional<LimiteEntrega> findByDia(LocalDate dia);

    List<LimiteEntrega> findByDiaGreaterThanEqualOrderByDiaAsc(LocalDate dia);

    List<LimiteEntrega> findByDiaBetween(LocalDate inicio, LocalDate fim);
}