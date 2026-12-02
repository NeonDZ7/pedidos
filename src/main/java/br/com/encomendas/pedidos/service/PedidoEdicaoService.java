package br.com.encomendas.pedidos.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.encomendas.pedidos.dto.EnderecoDto;
import br.com.encomendas.pedidos.dto.ItemPedidoAtualizacaoRequest;
import br.com.encomendas.pedidos.dto.ItemPedidoRequest;
import br.com.encomendas.pedidos.dto.PedidoAtualizacaoRequest;
import br.com.encomendas.pedidos.dto.PedidoDetalheResponse;
import br.com.encomendas.pedidos.exception.RecursoNaoEncontradoException;
import br.com.encomendas.pedidos.exception.RegraNegocioException;
import br.com.encomendas.pedidos.model.Endereco;
import br.com.encomendas.pedidos.model.Funcionario;
import br.com.encomendas.pedidos.model.ItemPedido;
import br.com.encomendas.pedidos.model.Pedido;
import br.com.encomendas.pedidos.model.Produto;
import br.com.encomendas.pedidos.model.enums.StatusPedido;
import br.com.encomendas.pedidos.model.enums.TipoEntrega;
import br.com.encomendas.pedidos.repository.ItemPedidoRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PedidoEdicaoService {

    private final PedidoService pedidoService;
    private final FuncionarioService funcionarioService;
    private final ProdutoService produtoService;
    private final AgendaService agendaService;
    private final AlteracaoService alteracaoService;
    private final ItemPedidoRepository itemPedidoRepository;

    @Transactional
    public PedidoDetalheResponse atualizar(
            Long pedidoId, PedidoAtualizacaoRequest request, Long funcionarioId, String senhaProprietario) {
        Pedido pedido = pedidoEditavel(pedidoId);
        Funcionario funcionario = funcionarioService.buscarEntidade(funcionarioId);

        atualizarCliente(pedido, funcionario, request);
        atualizarData(pedido, funcionario, request.dataEntrega(), senhaProprietario);
        atualizarEntrega(pedido, funcionario, request);
        atualizarObservacoes(pedido, funcionario, request.observacoes());

        return pedidoService.detalhar(pedido);
    }

    @Transactional
    public PedidoDetalheResponse adicionarItem(Long pedidoId, ItemPedidoRequest request, Long funcionarioId) {
        Pedido pedido = pedidoEditavel(pedidoId);
        Funcionario funcionario = funcionarioService.buscarEntidade(funcionarioId);

        ItemPedido item = pedidoService.montarItem(request);
        pedido.adicionarItem(item);
        itemPedidoRepository.save(item);
        alteracaoService.registrar(pedido, funcionario, "Item adicionado", null, descreverItem(item), true);

        return pedidoService.detalhar(pedido);
    }

    @Transactional
    public PedidoDetalheResponse atualizarItem(
            Long pedidoId, Long itemId, ItemPedidoAtualizacaoRequest request, Long funcionarioId) {
        Pedido pedido = pedidoEditavel(pedidoId);
        Funcionario funcionario = funcionarioService.buscarEntidade(funcionarioId);
        ItemPedido item = buscarItem(pedido, itemId);
        String nomeItem = item.getProduto().getNome();

        if (request.produtoId() != null && !request.produtoId().equals(item.getProduto().getId())) {
            Produto novo = produtoService.buscarEntidade(request.produtoId());
            if (!novo.isAtivo()) {
                throw new RegraNegocioException("O produto '" + novo.getNome() + "' está inativo.");
            }
            alteracaoService.registrar(pedido, funcionario, "Produto do item trocado", nomeItem, novo.getNome(), true);
            item.setProduto(novo);
            nomeItem = novo.getNome();
        }

        if (request.quantidade() != null && request.quantidade() != item.getQuantidade()) {
            alteracaoService.registrar(pedido, funcionario, "Quantidade alterada (" + nomeItem + ")",
                    String.valueOf(item.getQuantidade()), String.valueOf(request.quantidade()), true);
            item.setQuantidade(request.quantidade());
        }

        if (request.personalizacao() != null) {
            String nova = Formatacao.textoOuNulo(request.personalizacao());
            if (!Objects.equals(nova, item.getPersonalizacao())) {
                alteracaoService.registrar(pedido, funcionario, "Personalização alterada (" + nomeItem + ")",
                        item.getPersonalizacao(), nova, true);
                item.setPersonalizacao(nova);
            }
        }

        if (request.valorUnitario() != null) {
            BigDecimal novo = request.valorUnitario().setScale(2, RoundingMode.HALF_UP);
            if (novo.compareTo(item.getValorUnitario()) != 0) {
                alteracaoService.registrar(pedido, funcionario, "Valor unitário alterado (" + nomeItem + ")",
                        Formatacao.dinheiro(item.getValorUnitario()), Formatacao.dinheiro(novo), false);
                item.setValorUnitario(novo);
            }
        }

        return pedidoService.detalhar(pedido);
    }

    @Transactional
    public PedidoDetalheResponse removerItem(Long pedidoId, Long itemId, Long funcionarioId) {
        Pedido pedido = pedidoEditavel(pedidoId);
        Funcionario funcionario = funcionarioService.buscarEntidade(funcionarioId);
        ItemPedido item = buscarItem(pedido, itemId);

        if (pedido.getItens().size() <= 1) {
            throw new RegraNegocioException("O pedido precisa ter pelo menos um item.");
        }
        String descricao = descreverItem(item);
        pedido.getItens().remove(item);
        alteracaoService.registrar(pedido, funcionario, "Item removido", descricao, null, true);

        return pedidoService.detalhar(pedido);
    }

    private Pedido pedidoEditavel(Long pedidoId) {
        Pedido pedido = pedidoService.buscarEntidade(pedidoId);
        if (pedido.getStatus() == StatusPedido.ENTREGUE || pedido.getStatus() == StatusPedido.CANCELADO) {
            throw new RegraNegocioException("Pedido " + pedido.getStatus() + " não pode ser alterado.");
        }
        return pedido;
    }

    private ItemPedido buscarItem(Pedido pedido, Long itemId) {
        return pedido.getItens().stream()
                .filter(item -> item.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new RecursoNaoEncontradoException("Item " + itemId + " não encontrado neste pedido."));
    }

    private void atualizarCliente(Pedido pedido, Funcionario funcionario, PedidoAtualizacaoRequest request) {
        if (request.nomeCliente() != null) {
            String novo = request.nomeCliente().trim();
            if (novo.isEmpty()) {
                throw new RegraNegocioException("O nome do cliente não pode ficar vazio.");
            }
            if (!novo.equals(pedido.getNomeCliente())) {
                alteracaoService.registrar(pedido, funcionario, "Nome do cliente alterado",
                        pedido.getNomeCliente(), novo, false);
                pedido.setNomeCliente(novo);
            }
        }
        if (request.contatoCliente() != null) {
            String novo = request.contatoCliente().trim();
            if (novo.isEmpty()) {
                throw new RegraNegocioException("O contato do cliente não pode ficar vazio.");
            }
            if (!novo.equals(pedido.getContatoCliente())) {
                alteracaoService.registrar(pedido, funcionario, "Contato do cliente alterado",
                        pedido.getContatoCliente(), novo, false);
                pedido.setContatoCliente(novo);
            }
        }
    }

    private void atualizarData(Pedido pedido, Funcionario funcionario, LocalDate nova, String senhaProprietario) {
        if (nova == null || nova.equals(pedido.getDataEntrega())) {
            return;
        }
        pedidoService.validarDataFutura(nova);
        agendaService.exigirVagaNoDia(nova, senhaProprietario);
        alteracaoService.registrar(pedido, funcionario, "Data de entrega alterada",
                Formatacao.data(pedido.getDataEntrega()), Formatacao.data(nova), true);
        pedido.setDataEntrega(nova);
    }

    private void atualizarEntrega(Pedido pedido, Funcionario funcionario, PedidoAtualizacaoRequest request) {
        if (request.tipoEntrega() == null && request.endereco() == null) {
            return;
        }
        TipoEntrega tipo = request.tipoEntrega() != null ? request.tipoEntrega() : pedido.getTipoEntrega();
        EnderecoDto informado = request.endereco() != null ? request.endereco() : EnderecoDto.de(pedido.getEndereco());
        pedidoService.validarEntrega(tipo, informado);

        Endereco novoEndereco = tipo == TipoEntrega.ENTREGA ? informado.paraEntidade() : null;
        String antes = descreverEntrega(pedido.getTipoEntrega(), pedido.getEndereco());
        String depois = descreverEntrega(tipo, novoEndereco);
        if (antes.equals(depois)) {
            return;
        }
        alteracaoService.registrar(pedido, funcionario, "Forma de entrega alterada", antes, depois, false);
        pedido.setTipoEntrega(tipo);
        pedido.setEndereco(novoEndereco);
    }

    private void atualizarObservacoes(Pedido pedido, Funcionario funcionario, String texto) {
        if (texto == null) {
            return;
        }
        String nova = Formatacao.textoOuNulo(texto);
        if (Objects.equals(nova, pedido.getObservacoes())) {
            return;
        }
        alteracaoService.registrar(pedido, funcionario, "Observações alteradas", pedido.getObservacoes(), nova, false);
        pedido.setObservacoes(nova);
    }

    private String descreverItem(ItemPedido item) {
        String personalizacao = item.getPersonalizacao() == null ? "" : " (" + item.getPersonalizacao() + ")";
        return item.getQuantidade() + " x " + item.getProduto().getNome() + personalizacao;
    }

    private String descreverEntrega(TipoEntrega tipo, Endereco endereco) {
        if (tipo == TipoEntrega.RETIRADA || endereco == null) {
            return "Retirada na loja";
        }
        return "Entrega em " + endereco.getRua() + ", " + endereco.getNumero() + " - " + endereco.getBairro()
                + ", " + endereco.getCidade() + "/" + endereco.getUf();
    }
}