
package br.com.encomendas.pedidos.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.encomendas.pedidos.model.Produto;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    List<Produto> findAllByOrderByNomeAsc();

    List<Produto> findByAtivoTrueOrderByNomeAsc();

    List<Produto> findByAtivoFalseOrderByNomeAsc();

    boolean existsByNomeIgnoreCase(String nome);

    boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);
}
