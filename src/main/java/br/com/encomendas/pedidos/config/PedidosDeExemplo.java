package br.com.encomendas.pedidos.config;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import br.com.encomendas.pedidos.dto.EnderecoDto;
import br.com.encomendas.pedidos.dto.ItemPedidoAtualizacaoRequest;
import br.com.encomendas.pedidos.dto.ItemPedidoRequest;
import br.com.encomendas.pedidos.dto.MudancaStatusRequest;
import br.com.encomendas.pedidos.dto.PagamentoRequest;
import br.com.encomendas.pedidos.dto.PedidoDetalheResponse;
import br.com.encomendas.pedidos.dto.PedidoRequest;
import br.com.encomendas.pedidos.model.enums.CanalOrigem;
import br.com.encomendas.pedidos.model.enums.FormaPagamento;
import br.com.encomendas.pedidos.model.enums.FuncaoFuncionario;
import br.com.encomendas.pedidos.model.enums.StatusPedido;
import br.com.encomendas.pedidos.model.enums.TipoEntrega;
import br.com.encomendas.pedidos.model.enums.TipoPagamento;
import br.com.encomendas.pedidos.repository.FuncionarioRepository;
import br.com.encomendas.pedidos.repository.PedidoRepository;
import br.com.encomendas.pedidos.repository.ProdutoRepository;
import br.com.encomendas.pedidos.service.PagamentoService;
import br.com.encomendas.pedidos.service.PedidoEdicaoService;
import br.com.encomendas.pedidos.service.PedidoService;
import br.com.encomendas.pedidos.service.PedidoStatusService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@Order(2)
@RequiredArgsConstructor
public class PedidosDeExemplo implements ApplicationRunner {

    private final PedidoRepository pedidoRepository;
    private final FuncionarioRepository funcionarioRepository;
    private final ProdutoRepository produtoRepository;
    private final PedidoService pedidoService;
    private final PedidoStatusService pedidoStatusService;
    private final PedidoEdicaoService pedidoEdicaoService;
    private final PagamentoService pagamentoService;

    @Override
    public void run(ApplicationArguments args) {
        if (pedidoRepository.count() > 0) {
            return;
        }
        try {
            criarExemplos();
            log.info("Pedidos de exemplo criados.");
        } catch (RuntimeException ex) {
            log.warn("Não foi possível criar os pedidos de exemplo: {}", ex.getMessage());
        }
    }

    private void criarExemplos() {
        Long atendimento = idDaFuncao(FuncaoFuncionario.ATENDIMENTO);
        Long producao = idDaFuncao(FuncaoFuncionario.PRODUCAO);
        Long entregas = idDaFuncao(FuncaoFuncionario.ENTREGAS);

        PedidoDetalheResponse emRisco = criar("Fernanda Oliveira", CanalOrigem.WHATSAPP, 1,
                TipoEntrega.RETIRADA, atendimento,
                item("Caneca personalizada", 30, "Foto da turma e nome da escola"));
        mudar(emRisco.id(), atendimento, StatusPedido.CONFIRMADO);
        mudar(emRisco.id(), producao, StatusPedido.EM_PRODUCAO);
        pagar(emRisco.id(), atendimento, "420.00");

        PedidoDetalheResponse aguardando = criar("Bruno Martins", CanalOrigem.INSTAGRAM, 6,
                TipoEntrega.ENTREGA, atendimento,
                item("Camiseta personalizada", 20, "Estampa do time, tamanhos variados"));
        mudar(aguardando.id(), atendimento, StatusPedido.CONFIRMADO);
        mudar(aguardando.id(), producao, StatusPedido.EM_PRODUCAO);
        mudar(aguardando.id(), producao, StatusPedido.AGUARDANDO_MATERIAL);
        pagar(aguardando.id(), atendimento, "450.00");

        PedidoDetalheResponse comAlteracao = criar("Marina e Rafael", CanalOrigem.PRESENCIAL, 10,
                TipoEntrega.ENTREGA, atendimento,
                item("Convite de casamento", 150, "Fundo bege com flores"),
                item("Lembrancinha personalizada", 150, "Nomes dos noivos e a data"));
        mudar(comAlteracao.id(), atendimento, StatusPedido.CONFIRMADO);
        pedidoEdicaoService.atualizarItem(comAlteracao.id(), comAlteracao.itens().get(0).id(),
                new ItemPedidoAtualizacaoRequest(null, 180, null, null), atendimento);
        pagar(comAlteracao.id(), atendimento, "500.00");

        PedidoDetalheResponse pronto = criar("Doce Sabor Confeitaria", CanalOrigem.WHATSAPP, 3,
                TipoEntrega.RETIRADA, atendimento,
                item("Topo de bolo personalizado", 4, "Tema de aniversário infantil"));
        mudar(pronto.id(), atendimento, StatusPedido.CONFIRMADO);
        mudar(pronto.id(), producao, StatusPedido.EM_PRODUCAO);
        mudar(pronto.id(), producao, StatusPedido.PRONTO);
        pagar(pronto.id(), atendimento, "70.00");

        criar("Alfa Brindes", CanalOrigem.INSTAGRAM, 15, TipoEntrega.ENTREGA, atendimento,
                item("Caixa de brindes corporativos", 40, "Logotipo da empresa na tampa"));

        PedidoDetalheResponse entregue = criar("Patrícia Gomes", CanalOrigem.WHATSAPP, 0,
                TipoEntrega.RETIRADA, atendimento,
                item("Cartela de adesivos personalizados", 10, "Adesivos redondos com o nome da loja"));
        mudar(entregue.id(), atendimento, StatusPedido.CONFIRMADO);
        mudar(entregue.id(), producao, StatusPedido.EM_PRODUCAO);
        mudar(entregue.id(), producao, StatusPedido.PRONTO);
        pagar(entregue.id(), atendimento, "120.00");
        mudar(entregue.id(), entregas, StatusPedido.ENTREGUE);
    }

    private PedidoDetalheResponse criar(
            String cliente, CanalOrigem canal, int diasAteEntrega, TipoEntrega tipo, Long funcionarioId,
            ItemPedidoRequest... itens) {
        EnderecoDto endereco = tipo == TipoEntrega.ENTREGA
                ? new EnderecoDto("01001-000", "Rua das Acácias", "250", null, "Centro", "São Paulo", "SP")
                : null;
        PedidoRequest request = new PedidoRequest(cliente, "(11) 99999-0000", canal,
                LocalDate.now().plusDays(diasAteEntrega), tipo, endereco, null, List.of(itens));
        return pedidoService.criar(request, funcionarioId, null);
    }

    private ItemPedidoRequest item(String nomeProduto, int quantidade, String personalizacao) {
        Long produtoId = produtoRepository.findAll().stream()
                .filter(produto -> produto.getNome().equals(nomeProduto))
                .findFirst()
                .orElseThrow()
                .getId();
        return new ItemPedidoRequest(produtoId, quantidade, personalizacao, null);
    }

    private void mudar(Long pedidoId, Long funcionarioId, StatusPedido status) {
        pedidoStatusService.mudarStatus(pedidoId, new MudancaStatusRequest(status, null), funcionarioId, null);
    }

    private void pagar(Long pedidoId, Long funcionarioId, String valor) {
        pagamentoService.registrar(pedidoId,
                new PagamentoRequest(new BigDecimal(valor), null, FormaPagamento.PIX, TipoPagamento.ANTECIPADO),
                funcionarioId);
    }

    private Long idDaFuncao(FuncaoFuncionario funcao) {
        return funcionarioRepository.findAll().stream()
                .filter(funcionario -> funcionario.getFuncao() == funcao)
                .findFirst()
                .orElseThrow()
                .getId();
    }
}