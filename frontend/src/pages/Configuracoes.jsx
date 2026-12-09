
import { useEffect, useState } from "react";
import {
  Settings,
  Package,
  AlertTriangle,
  Lock,
  Save,
  RotateCcw,
} from "lucide-react";

import {
  buscarConfiguracao,
  atualizarConfiguracao,
} from "../services/configuracaoService";

function Configuracoes() {
  // Armazena os valores das configurações do sistema.
  const [limitePadrao, setLimitePadrao] = useState("10");
  const [diasParaRisco, setDiasParaRisco] = useState("2");
  const [senha, setSenha] = useState("");

  // Controla os estados de carregamento e salvamento.
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  // Armazena mensagens exibidas ao usuário.
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  // Busca as configurações atuais no backend.
  async function carregarConfiguracao() {
    try {
      setCarregando(true);
      setErro("");

      const dados = await buscarConfiguracao();

      setLimitePadrao(String(dados.limitePadraoEntregasPorDia));
      setDiasParaRisco(String(dados.diasParaRisco));
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  // Carrega as configurações quando a página é aberta.
  useEffect(() => {
    carregarConfiguracao();
  }, []);

  // Valida e envia as novas configurações para o backend.
  async function handleSalvar(event) {
    event.preventDefault();

    setErro("");
    setSucesso("");

    const limite = Number(limitePadrao);
    const dias = Number(diasParaRisco);

    // O limite precisa ser um número inteiro maior que zero.
    if (!Number.isInteger(limite) || limite < 1) {
      setErro("O limite padrão deve ser de pelo menos 1 entrega.");
      return;
    }

    // A quantidade de dias não pode ser negativa.
    if (!Number.isInteger(dias) || dias < 0) {
      setErro("A quantidade de dias para risco não pode ser negativa.");
      return;
    }

    // Exige a senha do proprietário para autorizar a alteração.
    if (!senha.trim()) {
      setErro("Digite a senha do proprietário para salvar.");
      return;
    }

    try {
      setSalvando(true);

      const dadosAtualizados = await atualizarConfiguracao(
        {
          limitePadraoEntregasPorDia: limite,
          diasParaRisco: dias,
        },
        senha
      );

      // Atualiza os campos com os valores confirmados pelo backend.
      setLimitePadrao(
        String(dadosAtualizados.limitePadraoEntregasPorDia)
      );

      setDiasParaRisco(
        String(dadosAtualizados.diasParaRisco)
      );

      setSenha("");
      setSucesso("Configurações atualizadas com sucesso!");
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  }

  // Recupera os valores salvos e limpa as mensagens da tela.
  function restaurarValores() {
    carregarConfiguracao();
    setSenha("");
    setErro("");
    setSucesso("");
  }

  // Exibe uma mensagem enquanto as configurações são carregadas.
  if (carregando) {
    return (
      <div className="config-message">
        Carregando configurações...
      </div>
    );
  }

  return (
    <div className="config-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">ADMINISTRAÇÃO DO SISTEMA</span>
          <h1>Configurações</h1>
          <p>
            Personalize os parâmetros gerais de funcionamento.
          </p>
        </div>
      </div>

      <div className="config-intro">
        <div className="config-intro-icon">
          <Settings size={23} />
        </div>

        <div>
          <h2>Parâmetros gerais</h2>
          <p>
            As alterações realizadas aqui serão utilizadas
            pelo sistema para controlar a capacidade de entregas
            e identificar pedidos que precisam de atenção.
          </p>
        </div>
      </div>

      {erro && (
        <div className="config-alert config-alert-error">
          <AlertTriangle size={17} />
          <span>{erro}</span>
        </div>
      )}

      {sucesso && (
        <div className="config-alert config-alert-success">
          <Save size={17} />
          <span>{sucesso}</span>
        </div>
      )}

      <form onSubmit={handleSalvar}>
        <div className="config-section">
          <div className="config-section-heading">
            <div>
              <span className="eyebrow">CAPACIDADE</span>
              <h2>Limite de entregas</h2>
              <p>
                Controle a quantidade de pedidos que podem ser
                entregues por dia.
              </p>
            </div>

            <div className="config-section-icon">
              <Package size={21} />
            </div>
          </div>

          <div className="config-field">
            <label htmlFor="limitePadrao">
              Limite padrão de entregas por dia
            </label>

            <input
              id="limitePadrao"
              type="number"
              min="1"
              step="1"
              value={limitePadrao}
              onChange={(event) =>
                setLimitePadrao(event.target.value)
              }
              required
            />

            <small>
              Esse valor será utilizado nos dias que não possuem
              um limite personalizado na Agenda.
            </small>
          </div>
        </div>

        <div className="config-section">
          <div className="config-section-heading">
            <div>
              <span className="eyebrow">ACOMPANHAMENTO</span>
              <h2>Pedidos em risco</h2>
              <p>
                Defina quando um pedido deve receber atenção
                especial.
              </p>
            </div>

            <div className="config-section-icon">
              <AlertTriangle size={21} />
            </div>
          </div>

          <div className="config-field">
            <label htmlFor="diasParaRisco">
              Dias para considerar um pedido em risco
            </label>

            <input
              id="diasParaRisco"
              type="number"
              min="0"
              step="1"
              value={diasParaRisco}
              onChange={(event) =>
                setDiasParaRisco(event.target.value)
              }
              required
            />

            <small>
              O sistema utiliza essa quantidade de dias para
              identificar pedidos próximos da data de entrega
              que ainda precisam de atenção.
            </small>
          </div>
        </div>

        <div className="config-security">
          <div className="config-security-icon">
            <Lock size={18} />
          </div>

          <div>
            <strong>Autorização do proprietário</strong>
            <p>
              Para salvar qualquer alteração, é necessário
              informar a senha do proprietário.
            </p>
          </div>
        </div>

        <div className="config-field config-password">
          <label htmlFor="senhaProprietario">
            Senha do proprietário
          </label>

          <input
            id="senhaProprietario"
            type="password"
            value={senha}
            onChange={(event) => setSenha(event.target.value)}
            placeholder="Digite a senha do proprietário"
            autoComplete="current-password"
            required
          />
        </div>

        <div className="config-actions">
          <button
            type="button"
            className="config-reset-button"
            onClick={restaurarValores}
            disabled={carregando || salvando}
          >
            <RotateCcw size={15} />
            Recarregar valores
          </button>

          <button
            type="submit"
            className="primary-button"
            disabled={salvando}
          >
            <Save size={16} />
            {salvando ? "Salvando..." : "Salvar configurações"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Configuracoes;
