
package br.com.encomendas.pedidos.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.encomendas.pedidos.dto.ProdutoRequest;
import br.com.encomendas.pedidos.dto.ProdutoResponse;
import br.com.encomendas.pedidos.exception.RecursoNaoEncontradoException;
import br.com.encomendas.pedidos.exception.RegraNegocioException;
import br.com.encomendas.pedidos.model.Produto;
import br.com.encomendas.pedidos.repository.ProdutoRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProdutoService {

    private final ProdutoRepository produtoRepository;

    @Transactional(readOnly = true)
    public List<ProdutoResponse> listar(Boolean somenteAtivos) {
        List<Produto> produtos;

        if (somenteAtivos == null) {
            produtos = produtoRepository.findAllByOrderByNomeAsc();
        } else if (somenteAtivos) {
            produtos = produtoRepository.findByAtivoTrueOrderByNomeAsc();
        } else {
            produtos = produtoRepository.findByAtivoFalseOrderByNomeAsc();
        }

        return produtos.stream().map(ProdutoResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public ProdutoResponse buscar(Long id) {
        return ProdutoResponse.de(buscarEntidade(id));
    }

    @Transactional
    public ProdutoResponse criar(ProdutoRequest request) {
        String nome = request.nome().trim();

        if (produtoRepository.existsByNomeIgnoreCase(nome)) {
            throw new RegraNegocioException("Já existe um produto com o nome '" + nome + "'.");
        }

        Produto produto = new Produto();
        produto.setNome(nome);
        produto.setPrecoBase(request.precoBase());
        produto.setAtivo(request.ativo() == null || request.ativo());

        return ProdutoResponse.de(produtoRepository.save(produto));
    }

    @Transactional
    public ProdutoResponse atualizar(Long id, ProdutoRequest request) {
        Produto produto = buscarEntidade(id);
        String nome = request.nome().trim();

        if (produtoRepository.existsByNomeIgnoreCaseAndIdNot(nome, id)) {
            throw new RegraNegocioException("Já existe outro produto com o nome '" + nome + "'.");
        }

        produto.setNome(nome);
        produto.setPrecoBase(request.precoBase());

        if (request.ativo() != null) {
            produto.setAtivo(request.ativo());
        }

        return ProdutoResponse.de(produto);
    }

    @Transactional(readOnly = true)
    public Produto buscarEntidade(Long id) {
        return produtoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produto " + id + " não encontrado."));
    }
}
