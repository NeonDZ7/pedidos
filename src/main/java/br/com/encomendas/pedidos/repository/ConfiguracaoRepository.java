package br.com.encomendas.pedidos.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.encomendas.pedidos.model.Configuracao;

public interface ConfiguracaoRepository extends JpaRepository<Configuracao, Long> {
}