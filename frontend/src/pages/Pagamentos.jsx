
import { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  Search,
  Plus,
  X,
  Receipt,
  CreditCard,
  RefreshCw,
} from "lucide-react";

import { buscarPedidos } from "../services/pedidoService";
import { buscarPagamentos, registrarPagamento } from "../services/pagamentoService";
import { buscarFuncionarios } from "../services/funcionarioService";

function formatarMoeda(valor) {
  return Number(valor ?? 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatarData(data) {
  if (!data) return "—";

  return new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR");
}

const formasPagamento = [
  { valor: "PIX", label: "PIX" },
  { valor: "DINHEIRO", label: "Dinheiro" },
  { valor: "CARTAO_DEBITO", label: "Cartão de débito" },
  { valor: "CARTAO_CREDITO", label: "Cartão de crédito" },
  { valor: "TRANSFERENCIA", label: "Transferência" },
];

const tiposPagamento = [
  { valor: "ANTECIPADO", label: "Antecipado" },
  { valor: "PARCIAL", label: "Parcial" },
  { valor: "RESTANTE", label: "Restante" },
];

function Pagamentos() {
  const [pedidos, setPedidos] = useState([]);
  const [funcionarios, setFuncionarios] = useState([]);
  const [pagamentos, setPagamentos] = useState([]);

  const [pedidoSelecionado, setPedidoSelecionado] = useState("");
  const [funcionarioSelecionado, setFuncionarioSelecionado] = useState("");

  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [carregandoHistorico, setCarregandoHistorico] = useState(false);
  const [erro, setErro] = useState("");

  const [modalAberto, setModalAberto] = useState(false);
  const [valor, setValor] = useState("");
  const [dataPagamento, setDataPagamento] = useState(
    new Date().toLocaleDateString("en-CA")
  );
  const [forma, setForma] = useState("PIX");
  const [tipo, setTipo] = useState("PARCIAL");
  const [salvando, setSalvando] = useState(false);
  const [erroFormulario, setErroFormulario] = useState("");

  async function carregarDados() {
    try {
      setCarregando(true);
      setErro("");

      const [listaPedidos, listaFuncionarios] = await Promise.all([
        buscarPedidos(),
        buscarFuncionarios(),
      ]);

      setPedidos(listaPedidos);
      setFuncionarios(listaFuncionarios);

      if (listaPedidos.length > 0) {
        setPedidoSelecionado((atual) =>
          atual || String(listaPedidos[0].id)
        );
      }

      if (listaFuncionarios.length > 0) {
        setFuncionarioSelecionado((atual) =>
          atual || String(listaFuncionarios[0].id)
        );
      }
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  async function carregarHistorico(id) {
    if (!id) {
      setPagamentos([]);
      return;
    }

    try {
      setCarregandoHistorico(true);
      const dados = await buscarPagamentos(id);
      setPagamentos(dados);
    } catch (error) {
      setErro(error.message);
      setPagamentos([]);
    } finally {
      setCarregandoHistorico(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  useEffect(() => {
    carregarHistorico(pedidoSelecionado);
  }, [pedidoSelecionado]);

  const pedidoAtual = pedidos.find(
    (pedido) => String(pedido.id) === String(pedidoSelecionado)
  );

  const pedidosFiltrados = useMemo(() => {
    const termo = busca.toLowerCase();

    return pedidos.filter((pedido) => {
      return (
        String(pedido.id).includes(termo) ||
        pedido.nomeCliente.toLowerCase().includes(termo)
      );
    });
  }, [pedidos, busca]);

  const totalRecebido = pagamentos.reduce(
    (total, pagamento) => total + Number(pagamento.valor),
    0
  );

  function abrirModal() {
    setValor("");
    setDataPagamento(new Date().toLocaleDateString("en-CA"));
    setForma("PIX");
    setTipo("PARCIAL");
    setErroFormulario("");
    setModalAberto(true);
  }

  async function handleRegistrar(event) {
    event.preventDefault();

    if (!pedidoSelecionado) {
      setErroFormulario("Selecione um pedido.");
      return;
    }

    if (!funcionarioSelecionado) {
      setErroFormulario("Selecione o funcionário responsável.");
      return;
    }

    if (valor === "" || !Number.isFinite(Number(valor)) || Number(valor) === 0) {
      setErroFormulario("Informe um valor diferente de zero.");
      return;
    }

    try {
      setSalvando(true);
      setErroFormulario("");

      await registrarPagamento(
        pedidoSelecionado,
        {
          valor: Number(valor),
          dataPagamento: dataPagamento || null,
          forma,
          tipo,
        },
        funcionarioSelecionado
      );

      setModalAberto(false);
      await carregarHistorico(pedidoSelecionado);
      await carregarDados();
    } catch (error) {
      setErroFormulario(error.message);
    } finally {
      setSalvando(false);
    }
  }

  function nomeForma(valorForma) {
    return formasPagamento.find((item) => item.valor === valorForma)?.label
      || valorForma;
  }

  function nomeTipo(valorTipo) {
    return tiposPagamento.find((item) => item.valor === valorTipo)?.label
      || valorTipo;
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">GESTÃO FINANCEIRA</span>
          <h1>Pagamentos</h1>
          <p>
            Acompanhe os valores recebidos e os saldos dos pedidos.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={abrirModal}
          disabled={!pedidoAtual}
        >
          <Plus size={18} />
          Registrar pagamento
        </button>
      </div>

      {erro && (
        <div className="payment-error">
          <span>{erro}</span>
          <button onClick={carregarDados}>
            <RefreshCw size={15} />
            Tentar novamente
          </button>
        </div>
      )}

      {carregando ? (
        <div className="payment-message">Carregando informações...</div>
      ) : (
        <>
          <div className="payment-layout">
            <section className="payment-orders">
              <div className="payment-section-heading">
                <div>
                  <h2>Pedidos</h2>
                  <p>Selecione um pedido para consultar os pagamentos.</p>
                </div>
                <span>{pedidos.length}</span>
              </div>

              <div className="payment-search">
                <Search size={17} />
                <input
                  placeholder="Buscar pedido ou cliente..."
                  value={busca}
                  onChange={(event) => setBusca(event.target.value)}
                />
              </div>

              <div className="payment-order-list">
                {pedidosFiltrados.map((pedido) => (
                  <button
                    key={pedido.id}
                    className={`payment-order-item ${
                      String(pedido.id) === String(pedidoSelecionado)
                        ? "selected"
                        : ""
                    }`}
                    onClick={() => setPedidoSelecionado(String(pedido.id))}
                  >
                    <div className="payment-order-top">
                      <strong>Pedido #{pedido.id}</strong>
                      <span>{formatarData(pedido.dataEntrega)}</span>
                    </div>

                    <span className="payment-order-client">
                      {pedido.nomeCliente}
                    </span>

                    <div className="payment-order-bottom">
                      <span>Total: {formatarMoeda(pedido.valorTotal)}</span>
                      <strong>
                        Saldo: {formatarMoeda(pedido.saldo)}
                      </strong>
                    </div>
                  </button>
                ))}

                {pedidosFiltrados.length === 0 && (
                  <div className="payment-list-empty">
                    Nenhum pedido encontrado.
                  </div>
                )}
              </div>
            </section>

            <section className="payment-details">
              {!pedidoAtual ? (
                <div className="payment-empty">
                  <Wallet size={35} />
                  <h2>Selecione um pedido</h2>
                  <p>O histórico financeiro será exibido aqui.</p>
                </div>
              ) : (
                <>
                  <div className="payment-section-heading">
                    <div>
                      <span className="eyebrow">RESUMO FINANCEIRO</span>
                      <h2>Pedido #{pedidoAtual.id}</h2>
                      <p>{pedidoAtual.nomeCliente}</p>
                    </div>
                  </div>

                  <div className="payment-summary">
                    <div>
                      <span>Valor total</span>
                      <strong>{formatarMoeda(pedidoAtual.valorTotal)}</strong>
                    </div>

                    <div>
                      <span>Saldo pendente</span>
                      <strong className="payment-balance">
                        {formatarMoeda(pedidoAtual.saldo)}
                      </strong>
                    </div>
                  </div>

                  <div className="payment-progress-area">
                    <div className="payment-progress-label">
                      <span>Recebido neste histórico</span>
                      <strong>{formatarMoeda(totalRecebido)}</strong>
                    </div>

                    <div className="payment-progress-track">
                      <div
                        className="payment-progress-fill"
                        style={{
                          width: `${
                            pedidoAtual.valorTotal > 0
                              ? Math.min(
                                  100,
                                  Math.max(
                                    0,
                                    (totalRecebido / pedidoAtual.valorTotal) * 100
                                  )
                                )
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="payment-history-heading">
                    <div>
                      <h3>Histórico de pagamentos</h3>
                      <p>Registros vinculados a este pedido.</p>
                    </div>
                    <Receipt size={19} />
                  </div>

                  {carregandoHistorico ? (
                    <div className="payment-message">
                      Carregando histórico...
                    </div>
                  ) : pagamentos.length === 0 ? (
                    <div className="payment-empty">
                      <CreditCard size={30} />
                      <h3>Nenhum pagamento registrado</h3>
                      <p>Este pedido ainda não possui pagamentos.</p>
                    </div>
                  ) : (
                    <div className="payment-history-list">
                      {pagamentos.map((pagamento) => (
                        <div className="payment-history-item" key={pagamento.id}>
                          <div className="payment-history-icon">
                            <Wallet size={18} />
                          </div>

                          <div className="payment-history-info">
                            <strong>{nomeForma(pagamento.forma)}</strong>
                            <span>
                              {nomeTipo(pagamento.tipo)} ·{" "}
                              {formatarData(pagamento.dataPagamento)}
                            </span>
                            <small>
                              Registrado por {pagamento.registradoPor}
                            </small>
                          </div>

                          <strong
                            className={
                              Number(pagamento.valor) < 0
                                ? "payment-negative"
                                : "payment-positive"
                            }
                          >
                            {formatarMoeda(pagamento.valor)}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        </>
      )}

      {modalAberto && (
        <div
          className="payment-modal-overlay"
          onClick={() => setModalAberto(false)}
        >
          <div
            className="payment-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="payment-modal-header">
              <div>
                <span className="eyebrow">GESTÃO FINANCEIRA</span>
                <h2>Registrar pagamento</h2>
                <p>
                  Pedido #{pedidoAtual?.id} · {pedidoAtual?.nomeCliente}
                </p>
              </div>

              <button
                className="payment-close"
                onClick={() => setModalAberto(false)}
                aria-label="Fechar"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleRegistrar}>
              <label>Valor do pagamento (R$)</label>
              <input
                type="number"
                step="0.01"
                placeholder="0,00"
                value={valor}
                onChange={(event) => setValor(event.target.value)}
                required
              />
              <small>
                Para registrar um estorno, informe um valor negativo.
              </small>

              <label>Data do pagamento</label>
              <input
                type="date"
                value={dataPagamento}
                onChange={(event) => setDataPagamento(event.target.value)}
              />

              <label>Forma de pagamento</label>
              <select
                value={forma}
                onChange={(event) => setForma(event.target.value)}
                required
              >
                {formasPagamento.map((item) => (
                  <option key={item.valor} value={item.valor}>
                    {item.label}
                  </option>
                ))}
              </select>

              <label>Tipo de pagamento</label>
              <select
                value={tipo}
                onChange={(event) => setTipo(event.target.value)}
                required
              >
                {tiposPagamento.map((item) => (
                  <option key={item.valor} value={item.valor}>
                    {item.label}
                  </option>
                ))}
              </select>

              <label>Funcionário responsável</label>
              <select
                value={funcionarioSelecionado}
                onChange={(event) =>
                  setFuncionarioSelecionado(event.target.value)
                }
                required
              >
                {funcionarios.map((funcionario) => (
                  <option key={funcionario.id} value={funcionario.id}>
                    {funcionario.nome}
                  </option>
                ))}
              </select>

              {erroFormulario && (
                <p className="payment-form-error">{erroFormulario}</p>
              )}

              <div className="payment-modal-actions">
                <button
                  type="button"
                  className="payment-cancel"
                  onClick={() => setModalAberto(false)}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={salvando}
                >
                  {salvando ? "Registrando..." : "Confirmar pagamento"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Pagamentos;
