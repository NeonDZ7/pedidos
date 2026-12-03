
import { useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Package,
  Settings,
  Trash2,
  X,
} from "lucide-react";

import {
  buscarDiasAgenda,
  buscarLimites,
  salvarLimite,
  removerLimite,
} from "../services/agendaService";

function obterDataLocal(data = new Date()) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

function formatarData(data) {
  return new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
}

function Agenda() {
  const [dias, setDias] = useState([]);
  const [limites, setLimites] = useState([]);

  const [inicio, setInicio] = useState(obterDataLocal());
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [modalAberto, setModalAberto] = useState(false);
  const [diaSelecionado, setDiaSelecionado] = useState("");

  const [limiteEntregas, setLimiteEntregas] = useState("5");
  const [senha, setSenha] = useState("");

  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  async function carregarAgenda() {
    try {
      setCarregando(true);
      setErro("");

      const [dadosDias, dadosLimites] = await Promise.all([
        buscarDiasAgenda(inicio, 14),
        buscarLimites(),
      ]);

      setDias(dadosDias);
      setLimites(dadosLimites);
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarAgenda();
  }, [inicio]);

  function mudarPeriodo(diasAdicionais) {
    const data = new Date(`${inicio}T00:00:00`);
    data.setDate(data.getDate() + diasAdicionais);

    setInicio(obterDataLocal(data));
  }

  function abrirModal(dia) {
    const limiteExistente = limites.find(
      (limite) => limite.dia === dia
    );

    const diaAgenda = dias.find((item) => item.dia === dia);

    setDiaSelecionado(dia);

    setLimiteEntregas(
      String(
        limiteExistente?.limiteEntregas ??
        diaAgenda?.limite ??
        5
      )
    );

    setSenha("");
    setMensagem("");
    setModalAberto(true);
  }

  async function handleSalvarLimite(event) {
    event.preventDefault();

    if (!diaSelecionado || !senha.trim()) {
      setMensagem("Preencha a senha do proprietário.");
      return;
    }

    try {
      setSalvando(true);
      setMensagem("");

      await salvarLimite(
        {
          dia: diaSelecionado,
          limiteEntregas: Number(limiteEntregas),
        },
        senha
      );

      setModalAberto(false);
      await carregarAgenda();
    } catch (error) {
      setMensagem(error.message);
    } finally {
      setSalvando(false);
    }
  }

  async function handleRemoverLimite(dia) {
    const senhaProprietario = window.prompt(
      "Digite a senha do proprietário para remover o limite personalizado:"
    );

    if (!senhaProprietario) return;

    try {
      await removerLimite(dia, senhaProprietario);
      await carregarAgenda();
    } catch (error) {
      window.alert(error.message);
    }
  }

  const quantidadePedidos = dias.reduce(
    (total, dia) => total + dia.pedidos,
    0
  );

  const quantidadeVagas = dias.reduce(
    (total, dia) => total + dia.vagas,
    0
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">GESTÃO DE ENCOMENDAS</span>
          <h1>Agenda</h1>
          <p>
            Acompanhe as entregas e a capacidade de produção.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => abrirModal(inicio)}
        >
          <Settings size={17} />
          Definir limite
        </button>
      </div>

      <div className="agenda-stats">
        <div className="agenda-stat-card">
          <div className="agenda-stat-icon">
            <CalendarDays size={19} />
          </div>
          <div>
            <span>Pedidos programados</span>
            <strong>{quantidadePedidos}</strong>
            <small>Nos próximos 14 dias</small>
          </div>
        </div>

        <div className="agenda-stat-card">
          <div className="agenda-stat-icon">
            <Package size={19} />
          </div>
          <div>
            <span>Vagas disponíveis</span>
            <strong>{quantidadeVagas}</strong>
            <small>Capacidade restante</small>
          </div>
        </div>

        <div className="agenda-stat-card">
          <div className="agenda-stat-icon">
            <Clock size={19} />
          </div>
          <div>
            <span>Dias com limite atingido</span>
            <strong>{dias.filter((dia) => dia.cheio).length}</strong>
            <small>Precisam de atenção</small>
          </div>
        </div>
      </div>

      <div className="agenda-calendar-header">
        <div>
          <h2>Programação de entregas</h2>
          <p>Visualize a ocupação de cada dia.</p>
        </div>

        <div className="agenda-navigation">
          <button
            className="agenda-nav-button"
            onClick={() => mudarPeriodo(-14)}
            aria-label="Período anterior"
          >
            <ChevronLeft size={19} />
          </button>

          <button
            className="agenda-nav-button"
            onClick={() => setInicio(obterDataLocal())}
          >
            Hoje
          </button>

          <button
            className="agenda-nav-button"
            onClick={() => mudarPeriodo(14)}
            aria-label="Próximo período"
          >
            <ChevronRight size={19} />
          </button>
        </div>
      </div>

      {carregando && (
        <div className="agenda-message">
          Carregando programação...
        </div>
      )}

      {erro && (
        <div className="agenda-message agenda-error">
          <strong>Não foi possível carregar a Agenda.</strong>
          <p>{erro}</p>
          <p>Confira se o Spring Boot está rodando na porta 8080.</p>
          <button
            className="agenda-retry-button"
            onClick={carregarAgenda}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {!carregando && !erro && (
        <div className="agenda-days-grid">
          {dias.map((dia) => {
            const limitePersonalizado = limites.find(
              (limite) => limite.dia === dia.dia
            );

            const ocupacao =
              dia.limite > 0
                ? Math.min((dia.pedidos / dia.limite) * 100, 100)
                : 100;

            return (
              <div
                className={`agenda-day-card ${dia.cheio ? "agenda-day-full" : ""}`}
                key={dia.dia}
              >
                <div className="agenda-day-top">
                  <div>
                    <span className="agenda-day-date">
                      {formatarData(dia.dia)}
                    </span>
                    <strong>{dia.dia.slice(8, 10)}</strong>
                  </div>

                  {limitePersonalizado && (
                    <span className="agenda-custom-label">
                      Personalizado
                    </span>
                  )}
                </div>

                <div className="agenda-day-numbers">
                  <div>
                    <strong>{dia.pedidos}</strong>
                    <span>Pedidos</span>
                  </div>

                  <div>
                    <strong>{dia.vagas}</strong>
                    <span>Vagas</span>
                  </div>
                </div>

                <div className="agenda-progress">
                  <div
                    className="agenda-progress-fill"
                    style={{ width: `${ocupacao}%` }}
                  />
                </div>

                <div className="agenda-limit-info">
                  Limite de {dia.limite} entregas
                </div>

                <div
                  className={`agenda-day-status ${dia.cheio ? "full" : "available"}`}
                >
                  {dia.cheio
                    ? "Limite atingido"
                    : "Disponível"}
                </div>

                <div className="agenda-day-actions">
                  <button
                    onClick={() => abrirModal(dia.dia)}
                  >
                    <Settings size={14} />
                    Ajustar limite
                  </button>

                  {limitePersonalizado && (
                    <button
                      className="agenda-remove-button"
                      onClick={() => handleRemoverLimite(dia.dia)}
                      title="Remover limite personalizado"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalAberto && (
        <div
          className="agenda-modal-overlay"
          onClick={() => setModalAberto(false)}
        >
          <div
            className="agenda-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="agenda-modal-header">
              <div>
                <span className="eyebrow">CONFIGURAÇÃO</span>
                <h2>Limite de entregas</h2>
                <p>
                  Defina a capacidade para uma data específica.
                </p>
              </div>

              <button
                className="agenda-close-button"
                onClick={() => setModalAberto(false)}
                aria-label="Fechar"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSalvarLimite}>
              <label>Data</label>
              <input
                type="date"
                value={diaSelecionado}
                onChange={(event) =>
                  setDiaSelecionado(event.target.value)
                }
                required
              />

              <label>Limite de entregas</label>
              <input
                type="number"
                min="0"
                value={limiteEntregas}
                onChange={(event) =>
                  setLimiteEntregas(event.target.value)
                }
                required
              />

              <label>Senha do proprietário</label>
              <input
                type="password"
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
                placeholder="Digite a senha"
                required
              />

              {mensagem && (
                <p className="agenda-form-error">{mensagem}</p>
              )}

              <div className="agenda-modal-actions">
                <button
                  type="button"
                  className="agenda-cancel-button"
                  onClick={() => setModalAberto(false)}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={salvando}
                >
                  {salvando ? "Salvando..." : "Salvar limite"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Agenda;
