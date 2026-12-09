package br.com.encomendas.pedidos.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.encomendas.pedidos.model.Alteracao;
import br.com.encomendas.pedidos.model.enums.RespostaProducao;

public interface AlteracaoRepository extends JpaRepository<Alteracao, Long> {

    // Busca alterações de acordo com a resposta dada pela produção.
    java.util.List<Alteracao> findByRespostaProducaoOrderByFeitaEmAscIdAsc(RespostaProducao resposta);

    // Verifica se o pedido possui uma alteração com determinada resposta.
    boolean existsByPedidoIdAndRespostaProducao(Long pedidoId, RespostaProducao resposta);
}
