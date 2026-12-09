
package br.com.encomendas.pedidos.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.encomendas.pedidos.dto.EnderecoDto;
import br.com.encomendas.pedidos.dto.ItemPedidoRequest;
import br.com.encomendas.pedidos.dto.PedidoDetalheResponse;
import br.com.encomendas.pedidos.dto.PedidoRequest;
import br.com.encomendas.pedidos.dto.PedidoResumoResponse;
import br.com.encomendas.pedidos.exception.RecursoNaoEncontradoException;
import br.com.encomendas.pedidos.exception.RegraNegocioException;
import br.com.encomendas.pedidos.model.Endereco;
import br.com.encomendas.pedidos.model.Funcionario;
import br.com.encomendas.pedidos.model.HistoricoStatus;
import br.com.encomendas.pedidos.model.ItemPedido;
import br.com.encomendas.pedidos.model.Pedido;
import br.com.encomendas.pedidos.model.Produto;
import br.com.encomendas.pedidos.model.enums.StatusPedido;
import br.com.encomendas.pedidos.model.enums.TipoEntrega;
import br.com.encomendas.pedidos.repository.HistoricoStatusRepository;
import br.com.encomendas.pedidos.repository.PedidoRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PedidoService {

    private static final Sort ORDEM = Sort.by("dataEntrega").ascending().and(Sort.by("id").descending());

    private final PedidoRepository pedidoRepository;
    private final HistoricoStatusRepository historicoStatusRepository;
    private final ProdutoService produtoService;
    private final FuncionarioService funcionarioService;
    private final AgendaService agendaService;

    @Transactional
    public PedidoDetalheResponse criar(PedidoRequest request, Long funcionarioId, String senhaProprietario) {
        Funcionario funcionario = funcionarioService.buscarEntidade(funcionarioId);
        validarDataFutura(request.dataEntrega());
        validarEntrega(request.tipoEntrega(), request.endereco());

        // Somente pedidos que precisam ser entregues consomem vagas na agenda.
        if (request.tipoEntrega() == TipoEntrega.ENTREGA) {
            agendaService.exigirVagaNoDia(request.dataEntrega(), senhaProprietario);
        }

        Pedido pedido = new Pedido();
        pedido.setNomeCliente(request.nomeCliente().trim());
        pedido.setContatoCliente(request.contatoCliente().trim());
        pedido.setCanalOrigem(request.canalOrigem());
        pedido.setDataEntrega(request.dataEntrega());
        pedido.setTipoEntrega(request.tipoEntrega());
        pedido.setEndereco(enderecoPara(request.tipoEntrega(), request.endereco()));
        pedido.setObservacoes(Formatacao.textoOuNulo(request.observacoes()));
        pedido.setRegistradoPor(funcionario);
        request.itens().forEach(item -> pedido.adicionarItem(montarItem(item)));

        pedidoRepository.save(pedido);

        HistoricoStatus inicial = new HistoricoStatus();
        inicial.setPedido(pedido);
        inicial.setStatusNovo(StatusPedido.RECEBIDO);
        inicial.setFeitoPor(funcionario);
        historicoStatusRepository.save(inicial);
        pedido.getHistorico().add(inicial);

        return detalhar(pedido);
    }

    @Transactional(readOnly = true)
    public PedidoDetalheResponse buscarDetalhe(Long id) {
        return detalhar(buscarEntidade(id));
    }

    @Transactional(readOnly = true)
    public List<PedidoResumoResponse> listar(StatusPedido status, String busca) {
        String termo = busca == null ? "" : busca.trim();
        boolean numerico = !termo.isEmpty() && termo.length() <= 18 && termo.chars().allMatch(Character::isDigit);

        List<Pedido> pedidos;
        if (numerico) {
            Optional<Pedido> encontrado = pedidoRepository.findById(Long.parseLong(termo))
                    .filter(pedido -> status == null || pedido.getStatus() == status);
            pedidos = encontrado.stream().toList();
        } else if (status != null && !termo.isEmpty()) {
            pedidos = pedidoRepository.findByStatusAndNomeClienteContainingIgnoreCase(status, termo, ORDEM);
        } else if (status != null) {
            pedidos = pedidoRepository.findByStatus(status, ORDEM);
        } else if (!termo.isEmpty()) {
            pedidos = pedidoRepository.findByNomeClienteContainingIgnoreCase(termo, ORDEM);
        } else {
            pedidos = pedidoRepository.findAll(ORDEM);
        }

        int dias = agendaService.diasParaRisco();
        return pedidos.stream().map(pedido -> PedidoResumoResponse.de(pedido, dias)).toList();
    }

    @Transactional(readOnly = true)
    public Pedido buscarEntidade(Long id) {
        return pedidoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido " + id + " não encontrado."));
    }

    public PedidoDetalheResponse detalhar(Pedido pedido) {
        return PedidoDetalheResponse.de(pedido, agendaService.diasParaRisco());
    }

    public ItemPedido montarItem(ItemPedidoRequest request) {
        Produto produto = produtoService.buscarEntidade(request.produtoId());
        if (!produto.isAtivo()) {
            throw new RegraNegocioException("O produto '" + produto.getNome() + "' está inativo.");
        }
        ItemPedido item = new ItemPedido();
        item.setProduto(produto);
        item.setQuantidade(request.quantidade());
        item.setPersonalizacao(Formatacao.textoOuNulo(request.personalizacao()));
        BigDecimal valor = request.valorUnitario() != null ? request.valorUnitario() : produto.getPrecoBase();
        item.setValorUnitario(valor.setScale(2, RoundingMode.HALF_UP));
        return item;
    }

    public void validarDataFutura(LocalDate data) {
        if (data.isBefore(LocalDate.now())) {
            throw new RegraNegocioException("A data de entrega não pode ser no passado.");
        }
    }

    public void validarEntrega(TipoEntrega tipo, EnderecoDto endereco) {
        if (tipo != TipoEntrega.ENTREGA) {
            return;
        }
        boolean completo = endereco != null
                && preenchido(endereco.rua())
                && preenchido(endereco.numero())
                && preenchido(endereco.bairro())
                && preenchido(endereco.cidade())
                && endereco.uf() != null
                && endereco.uf().trim().length() == 2;
        if (!completo) {
            throw new RegraNegocioException("Para entrega, informe o endereço: rua, número, bairro, cidade e UF.");
        }
    }

    private Endereco enderecoPara(TipoEntrega tipo, EnderecoDto endereco) {
        return tipo == TipoEntrega.ENTREGA ? endereco.paraEntidade() : null;
    }

    private boolean preenchido(String texto) {
        return texto != null && !texto.isBlank();
    }
}
