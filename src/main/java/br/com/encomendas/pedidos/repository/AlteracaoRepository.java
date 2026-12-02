package br.com.encomendas.pedidos.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.encomendas.pedidos.model.Alteracao;
import br.com.encomendas.pedidos.model.enums.RespostaProducao;

public interface AlteracaoRepository extends JpaRepository<Alteracao, Long> {

    List<Alteracao> findByPedidoIdOrderByFeitaEmAscIdAsc(Long pedidoId);

    List<Alteracao> findByRespostaProducaoOrderByFeitaEmAscIdAsc(RespostaProducao resposta);

    boolean existsByPedidoIdAndRespostaProducao(Long pedidoId, RespostaProducao resposta);

    long countByRespostaProducao(RespostaProducao resposta);
}