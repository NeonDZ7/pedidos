package br.com.encomendas.pedidos.config;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import br.com.encomendas.pedidos.model.Configuracao;
import br.com.encomendas.pedidos.model.Funcionario;
import br.com.encomendas.pedidos.model.Produto;
import br.com.encomendas.pedidos.model.enums.FuncaoFuncionario;
import br.com.encomendas.pedidos.repository.ConfiguracaoRepository;
import br.com.encomendas.pedidos.repository.FuncionarioRepository;
import br.com.encomendas.pedidos.repository.ProdutoRepository;
import lombok.RequiredArgsConstructor;

@Component
@Order(1)
@RequiredArgsConstructor
public class DadosIniciais implements ApplicationRunner {

    private final ConfiguracaoRepository configuracaoRepository;
    private final FuncionarioRepository funcionarioRepository;
    private final ProdutoRepository produtoRepository;

    @Override
    public void run(ApplicationArguments args) {
        criarConfiguracao();
        criarFuncionarios();
        criarProdutos();
    }

    private void criarConfiguracao() {
        if (!configuracaoRepository.existsById(Configuracao.ID_UNICO)) {
            configuracaoRepository.save(new Configuracao());
        }
    }

    private void criarFuncionarios() {
        if (funcionarioRepository.count() > 0) {
            return;
        }
        funcionarioRepository.saveAll(List.of(
                funcionario("Mariana Souza", FuncaoFuncionario.ATENDIMENTO),
                funcionario("Carlos Lima", FuncaoFuncionario.PRODUCAO),
                funcionario("Paulo Santos", FuncaoFuncionario.ENTREGAS),
                funcionario("Renata Alves", FuncaoFuncionario.ADMINISTRACAO),
                funcionario("Roberto Ferreira", FuncaoFuncionario.PROPRIETARIO)));
    }

    private void criarProdutos() {
        if (produtoRepository.count() > 0) {
            return;
        }
        produtoRepository.saveAll(List.of(
                produto("Convite de casamento", "4.50"),
                produto("Lembrancinha personalizada", "6.90"),
                produto("Caneca personalizada", "28.00"),
                produto("Camiseta personalizada", "45.00"),
                produto("Topo de bolo personalizado", "35.00"),
                produto("Caixa de brindes corporativos", "18.50"),
                produto("Cartela de adesivos personalizados", "12.00")));
    }

    private Funcionario funcionario(String nome, FuncaoFuncionario funcao) {
        Funcionario funcionario = new Funcionario();
        funcionario.setNome(nome);
        funcionario.setFuncao(funcao);
        return funcionario;
    }

    private Produto produto(String nome, String precoBase) {
        Produto produto = new Produto();
        produto.setNome(nome);
        produto.setPrecoBase(new BigDecimal(precoBase));
        return produto;
    }
}