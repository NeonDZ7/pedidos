
package br.com.encomendas.pedidos.service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.encomendas.pedidos.dto.AgendaDiaResponse;
import br.com.encomendas.pedidos.dto.ConfiguracaoRequest;
import br.com.encomendas.pedidos.dto.ConfiguracaoResponse;
import br.com.encomendas.pedidos.dto.LimiteEntregaRequest;
import br.com.encomendas.pedidos.dto.LimiteEntregaResponse;
import br.com.encomendas.pedidos.exception.CapacidadeExcedidaException;
import br.com.encomendas.pedidos.model.Configuracao;
import br.com.encomendas.pedidos.model.LimiteEntrega;
import br.com.encomendas.pedidos.model.Pedido;
import br.com.encomendas.pedidos.model.enums.StatusPedido;
import br.com.encomendas.pedidos.model.enums.TipoEntrega;
import br.com.encomendas.pedidos.repository.ConfiguracaoRepository;
import br.com.encomendas.pedidos.repository.LimiteEntregaRepository;
import br.com.encomendas.pedidos.repository.PedidoRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AgendaService {

    private static final int JANELA_DIAS = 90;
    private static final DateTimeFormatter FORMATO_DATA = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final ConfiguracaoRepository configuracaoRepository;
    private final LimiteEntregaRepository limiteEntregaRepository;
    private final PedidoRepository pedidoRepository;
    private final AutorizacaoService autorizacaoService;

    private record CargaDoPeriodo(Map<LocalDate, Long> pedidosPorDia, Map<LocalDate, Integer> limitesPorDia) {
    }

    @Transactional(readOnly = true)
    public ConfiguracaoResponse buscarConfiguracao() {
        return ConfiguracaoResponse.de(configuracaoAtual());
    }

    @Transactional
    public ConfiguracaoResponse atualizarConfiguracao(ConfiguracaoRequest request, String senhaProprietario) {
        autorizacaoService.exigirSenhaDoProprietario(senhaProprietario);
        Configuracao configuracao = configuracaoAtual();
        configuracao.setLimitePadraoEntregasPorDia(request.limitePadraoEntregasPorDia());
        configuracao.setDiasParaRisco(request.diasParaRisco());
        return ConfiguracaoResponse.de(configuracaoRepository.save(configuracao));
    }

    @Transactional(readOnly = true)
    public int diasParaRisco() {
        return configuracaoAtual().getDiasParaRisco();
    }

    @Transactional(readOnly = true)
    public List<LimiteEntregaResponse> listarLimites() {
        return limiteEntregaRepository.findByDiaGreaterThanEqualOrderByDiaAsc(LocalDate.now()).stream()
                .map(LimiteEntregaResponse::de)
                .toList();
    }

    @Transactional
    public LimiteEntregaResponse definirLimite(LimiteEntregaRequest request, String senhaProprietario) {
        autorizacaoService.exigirSenhaDoProprietario(senhaProprietario);
        LimiteEntrega limite = limiteEntregaRepository.findByDia(request.dia()).orElseGet(LimiteEntrega::new);
        limite.setDia(request.dia());
        limite.setLimiteEntregas(request.limiteEntregas());
        return LimiteEntregaResponse.de(limiteEntregaRepository.save(limite));
    }

    @Transactional
    public void removerLimite(LocalDate dia, String senhaProprietario) {
        autorizacaoService.exigirSenhaDoProprietario(senhaProprietario);
        limiteEntregaRepository.findByDia(dia).ifPresent(limiteEntregaRepository::delete);
    }

    @Transactional(readOnly = true)
    public AgendaDiaResponse consultarDia(LocalDate dia) {
        int limitePadrao = configuracaoAtual().getLimitePadraoEntregasPorDia();
        AgendaDiaResponse resposta = montarDia(dia, carregarPeriodo(dia, dia), limitePadrao);
        if (!resposta.cheio()) {
            return resposta;
        }
        return resposta.comProximoDiaLivre(procurarProximoDiaLivre(dia, limitePadrao));
    }

    @Transactional(readOnly = true)
    public List<AgendaDiaResponse> listarProximosDias(LocalDate inicio, int quantidade) {
        int limitePadrao = configuracaoAtual().getLimitePadraoEntregasPorDia();
        LocalDate fim = inicio.plusDays(quantidade - 1L);
        CargaDoPeriodo carga = carregarPeriodo(inicio, fim);
        return inicio.datesUntil(fim.plusDays(1))
                .map(dia -> montarDia(dia, carga, limitePadrao))
                .toList();
    }

    @Transactional(readOnly = true)
    public void exigirVagaNoDia(LocalDate dia, String senhaProprietario) {
        AgendaDiaResponse agenda = consultarDia(dia);
        if (!agenda.cheio() || autorizacaoService.senhaValida(senhaProprietario)) {
            return;
        }
        LocalDate proximo = agenda.proximoDiaLivre();
        String sugestao = proximo == null
                ? ""
                : " O próximo dia livre é " + proximo.format(FORMATO_DATA) + ".";
        throw new CapacidadeExcedidaException(
                "O dia " + dia.format(FORMATO_DATA) + " já atingiu o limite de " + agenda.limite()
                        + " entregas." + sugestao
                        + " Para confirmar mesmo assim, é preciso a senha do proprietário.",
                proximo);
    }

    private Configuracao configuracaoAtual() {
        return configuracaoRepository.findById(Configuracao.ID_UNICO).orElseGet(Configuracao::new);
    }

    private CargaDoPeriodo carregarPeriodo(LocalDate inicio, LocalDate fim) {
        // A capacidade diária considera apenas pedidos que precisam ser entregues.
        Map<LocalDate, Long> pedidosPorDia = pedidoRepository
                .findByDataEntregaBetweenAndTipoEntregaAndStatusNot(
                        inicio, fim, TipoEntrega.ENTREGA, StatusPedido.CANCELADO)
                .stream()
                .collect(Collectors.groupingBy(Pedido::getDataEntrega, Collectors.counting()));

        Map<LocalDate, Integer> limitesPorDia = limiteEntregaRepository.findByDiaBetween(inicio, fim).stream()
                .collect(Collectors.toMap(LimiteEntrega::getDia, LimiteEntrega::getLimiteEntregas));

        return new CargaDoPeriodo(pedidosPorDia, limitesPorDia);
    }

    private AgendaDiaResponse montarDia(LocalDate dia, CargaDoPeriodo carga, int limitePadrao) {
        long pedidos = carga.pedidosPorDia().getOrDefault(dia, 0L);
        int limite = carga.limitesPorDia().getOrDefault(dia, limitePadrao);
        int vagas = (int) Math.max(0, limite - pedidos);
        return new AgendaDiaResponse(dia, pedidos, limite, vagas, vagas == 0, null);
    }

    private LocalDate procurarProximoDiaLivre(LocalDate dia, int limitePadrao) {
        LocalDate inicio = dia.plusDays(1);
        LocalDate fim = inicio.plusDays(JANELA_DIAS - 1L);
        CargaDoPeriodo carga = carregarPeriodo(inicio, fim);
        return inicio.datesUntil(fim.plusDays(1))
                .filter(candidato -> !montarDia(candidato, carga, limitePadrao).cheio())
                .findFirst()
                .orElse(null);
    }
}
