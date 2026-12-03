import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  Clock,
  RefreshCw,
  X,
  AlertCircle,
  ClipboardList,
} from "lucide-react";

import {
  buscarAlteracoesPendentes,
  responderAlteracao,
} from "../services/alteracaoService";

import { buscarFuncionarios } from "../services/funcionarioService";

function formatarData(data) {
  if (!data) return "—";

  return new Date(data).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Alteracoes() {
  const [alteracoes, setAlteracoes] = useState([]);
  const [funcionarios, setFuncionarios] = useState([]);

  const [funcionarioSelecionado, setFuncionarioSelecionado] = useState("");

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [alteracaoSelecionada, setAlteracaoSelecionada] = useState(null);
  const [resposta, setResposta] = useState("");

  const [respondendo, setRespondendo] = useState(false);
  const [erroFormulario, setErroFormulario] = useState("");

  async function carregarDados() {
    try {
      setCarregando(true);
      setErro("");

      const [listaAlteracoes, listaFuncionarios] = await Promise.all([
        buscarAlteracoesPendentes(),
        buscarFuncionarios(),
      ]);

      setAlteracoes(listaAlteracoes);
      setFuncionarios(listaFuncionarios);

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

  useEffect(() => {
    carregarDados();
  }, []);

  function abrirResposta(alteracao, tipoResposta) {
    setAlteracaoSelecionada(alteracao);
    setResposta(tipoResposta);
    setErroFormulario("");
  }

  function fecharResposta() {
    setAlteracaoSelecionada(null);
    setResposta("");
    setErroFormulario("");
  }

  async function confirmarResposta(event) {
    event.preventDefault();

    if (!funcionarioSelecionado) {
      setErroFormulario("Selecione o funcionário responsável.");
      return;
    }

    try {
      setRespondendo(true);
      setErroFormulario("");

      await responderAlteracao(
        alteracaoSelecionada.id,
        resposta,
        funcionarioSelecionado
      );

      fecharResposta();
      await carregarDados();
    } catch (error) {
      setErroFormulario(error.message);
    } finally {
      setRespondendo(false);
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">GESTÃO DE ENCOMENDAS</span>
          <h1>Alterações</h1>
          <p>
            Acompanhe as solicitações que precisam de resposta da produção.
          </p>
        </div>

        <button
          className="secondary-button"
          onClick={carregarDados}
          disabled={carregando}
        >
          <RefreshCw size={16} />
          Atualizar
        </button>
      </div>

      <div className="alteracoes-overview">
        <div className="alteracoes-overview-icon">
          <Clock size={21} />
        </div>

        <div>
          <span>Solicitações aguardando resposta</span>
          <strong>{alteracoes.length}</strong>
        </div>
      </div>

      {erro && (
        <div className="alteracoes-error">
          <AlertCircle size={18} />
          <span>{erro}</span>
          <button onClick={carregarDados}>Tentar novamente</button>
        </div>
      )}

      {carregando ? (
        <div className="alteracoes-empty">
          Carregando solicitações...
        </div>
      ) : !erro && alteracoes.length === 0 ? (
        <div className="alteracoes-empty">
          <div className="alteracoes-empty-icon">
            <Check size={28} />
          </div>
          <h2>Tudo em dia!</h2>
          <p>
            Não existem alterações aguardando resposta da produção.
          </p>
        </div>
      ) : (
        !erro && (
          <div className="alteracoes-list">
            {alteracoes.map((alteracao) => (
              <article
                className="alteracao-card"
                key={alteracao.id}
              >
                <div className="alteracao-card-header">
                  <div>
                    <span className="alteracao-id">
                      ALTERAÇÃO #{alteracao.id}
                    </span>
                    <h2>Pedido #{alteracao.pedidoId}</h2>
                    <p>{alteracao.nomeCliente}</p>
                  </div>

                  <span className="alteracao-pendente">
                    <Clock size={13} />
                    Pendente
                  </span>
                </div>

                <div className="alteracao-description">
                  <span>Descrição da alteração</span>
                  <p>{alteracao.descricao}</p>
                </div>

                <div className="alteracao-comparison">
                  <div>
                    <span>Valor anterior</span>
                    <p>{alteracao.valorAntes || "Não informado"}</p>
                  </div>

                  <div className="alteracao-arrow">
                    <ArrowRight size={18} />
                  </div>

                  <div>
                    <span>Novo valor</span>
                    <p>{alteracao.valorDepois || "Não informado"}</p>
                  </div>
                </div>

                <div className="alteracao-card-footer">
                  <div className="alteracao-meta">
                    <span>
                      Solicitado por <strong>{alteracao.feitaPor}</strong>
                    </span>
                    <span>{formatarData(alteracao.feitaEm)}</span>
                  </div>

                  <div className="alteracao-actions">
                    <button
                      className="alteracao-reject"
                      onClick={() =>
                        abrirResposta(alteracao, "NAO_CONSIGO")
                      }
                    >
                      <X size={15} />
                      Não consigo
                    </button>

                    <button
                      className="alteracao-approve"
                      onClick={() =>
                        abrirResposta(alteracao, "CONSIGO_ATENDER")
                      }
                    >
                      <Check size={15} />
                      Consigo atender
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )
      )}

      {alteracaoSelecionada && (
        <div
          className="alteracoes-modal-overlay"
          onClick={fecharResposta}
        >
          <div
            className="alteracoes-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="alteracoes-modal-header">
              <div>
                <span className="eyebrow">RESPOSTA DA PRODUÇÃO</span>
                <h2>
                  {resposta === "CONSIGO_ATENDER"
                    ? "Confirmar atendimento"
                    : "Informar impossibilidade"}
                </h2>
                <p>
                  Pedido #{alteracaoSelecionada.pedidoId} ·{" "}
                  {alteracaoSelecionada.nomeCliente}
                </p>
              </div>

              <button
                className="alteracoes-close"
                onClick={fecharResposta}
                aria-label="Fechar"
              >
                <X size={20} />
              </button>
            </div>

            <div className="alteracoes-confirmation">
              {resposta === "CONSIGO_ATENDER" ? (
                <>
                  <Check size={20} />
                  <p>
                    Você está confirmando que a produção consegue atender
                    esta alteração.
                  </p>
                </>
              ) : (
                <>
                  <AlertCircle size={20} />
                  <p>
                    Você está informando que a produção não consegue atender
                    esta alteração.
                  </p>
                </>
              )}
            </div>

            <form onSubmit={confirmarResposta}>
              <label>Funcionário responsável pela resposta</label>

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
                <p className="alteracoes-form-error">
                  {erroFormulario}
                </p>
              )}

              <div className="alteracoes-modal-actions">
                <button
                  type="button"
                  className="alteracoes-cancel"
                  onClick={fecharResposta}
                >
                  Voltar
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={respondendo}
                >
                  {respondendo ? "Enviando..." : "Confirmar resposta"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Alteracoes;
