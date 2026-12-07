
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Plus,
  Search,
  RefreshCw,
  X,
  UserRound,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import {
  buscarFuncionarios,
  criarFuncionario,
} from "../services/funcionarioService";

const funcoes = [
  { valor: "ATENDIMENTO", nome: "Atendimento" },
  { valor: "PRODUCAO", nome: "Produção" },
  { valor: "ENTREGAS", nome: "Entregas" },
  { valor: "ADMINISTRACAO", nome: "Administração" },
  { valor: "PROPRIETARIO", nome: "Proprietário" },
];

function nomeFuncao(funcao) {
  return funcoes.find((item) => item.valor === funcao)?.nome || funcao;
}

function iniciais(nome) {
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();
}

function Funcionarios() {
  const [funcionarios, setFuncionarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [busca, setBusca] = useState("");
  const [filtroFuncao, setFiltroFuncao] = useState("TODOS");

  const [modalAberto, setModalAberto] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erroFormulario, setErroFormulario] = useState("");
  const [sucesso, setSucesso] = useState("");

  const [nome, setNome] = useState("");
  const [funcao, setFuncao] = useState("ATENDIMENTO");
  const [senhaProprietario, setSenhaProprietario] = useState("");

  async function carregarFuncionarios() {
    try {
      setCarregando(true);
      setErro("");

      const dados = await buscarFuncionarios();
      setFuncionarios(dados);
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarFuncionarios();
  }, []);

  const funcionariosFiltrados = useMemo(() => {
    return funcionarios.filter((funcionario) => {
      const correspondeNome = funcionario.nome
        .toLowerCase()
        .includes(busca.toLowerCase());

      const correspondeFuncao =
        filtroFuncao === "TODOS" ||
        funcionario.funcao === filtroFuncao;

      return correspondeNome && correspondeFuncao;
    });
  }, [funcionarios, busca, filtroFuncao]);

  function abrirModal() {
    setNome("");
    setFuncao("ATENDIMENTO");
    setSenhaProprietario("");
    setErroFormulario("");
    setModalAberto(true);
  }

  function fecharModal() {
    if (salvando) return;

    setModalAberto(false);
    setErroFormulario("");
  }

  async function cadastrarFuncionario(event) {
    event.preventDefault();

    if (!nome.trim()) {
      setErroFormulario("Informe o nome do funcionário.");
      return;
    }

    if (!senhaProprietario.trim()) {
      setErroFormulario("Informe a senha do proprietário.");
      return;
    }

    try {
      setSalvando(true);
      setErroFormulario("");
      setSucesso("");

      await criarFuncionario(
        {
          nome: nome.trim(),
          funcao,
        },
        senhaProprietario
      );

      setModalAberto(false);
      setSucesso("Funcionário cadastrado com sucesso!");

      await carregarFuncionarios();
    } catch (error) {
      setErroFormulario(error.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <div className="page-heading funcionarios-heading">
        <div>
          <span className="eyebrow">GESTÃO DA EQUIPE</span>
          <h1>Funcionários</h1>
          <p>
            Consulte e cadastre os funcionários da empresa.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={abrirModal}
        >
          <Plus size={17} />
          Novo funcionário
        </button>
      </div>

      <div className="funcionarios-stats">
        <div className="funcionarios-stat-icon">
          <Users size={22} />
        </div>

        <div>
          <span>Total de funcionários cadastrados</span>
          <strong>{funcionarios.length}</strong>
        </div>
      </div>

      {sucesso && (
        <div className="funcionarios-success">
          <CheckCircle2 size={17} />
          {sucesso}
          <button onClick={() => setSucesso("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {erro && (
        <div className="funcionarios-error">
          <AlertCircle size={18} />
          <span>{erro}</span>
          <button onClick={carregarFuncionarios}>
            Tentar novamente
          </button>
        </div>
      )}

      <div className="funcionarios-toolbar">
        <div className="funcionarios-search">
          <Search size={17} />
          <input
            type="text"
            placeholder="Buscar funcionário pelo nome..."
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
          />
        </div>

        <select
          value={filtroFuncao}
          onChange={(event) => setFiltroFuncao(event.target.value)}
        >
          <option value="TODOS">Todas as funções</option>

          {funcoes.map((item) => (
            <option key={item.valor} value={item.valor}>
              {item.nome}
            </option>
          ))}
        </select>

        <button
          className="funcionarios-refresh"
          onClick={carregarFuncionarios}
          disabled={carregando}
          title="Atualizar lista"
        >
          <RefreshCw size={17} />
        </button>
      </div>

      <div className="funcionarios-table-container">
        <div className="funcionarios-table-heading">
          <div>
            <h2>Equipe cadastrada</h2>
            <p>
              {funcionariosFiltrados.length} funcionário(s) encontrado(s)
            </p>
          </div>
        </div>

        {carregando ? (
          <div className="funcionarios-empty">
            Carregando funcionários...
          </div>
        ) : erro ? (
          <div className="funcionarios-empty">
            Não foi possível carregar a equipe.
          </div>
        ) : funcionariosFiltrados.length === 0 ? (
          <div className="funcionarios-empty">
            <UserRound size={28} />
            <strong>Nenhum funcionário encontrado</strong>
            <span>
              Tente alterar a busca ou o filtro selecionado.
            </span>
          </div>
        ) : (
          <div className="funcionarios-table-scroll">
            <table className="funcionarios-table">
              <thead>
                <tr>
                  <th>FUNCIONÁRIO</th>
                  <th>IDENTIFICAÇÃO</th>
                  <th>FUNÇÃO</th>
                </tr>
              </thead>

              <tbody>
                {funcionariosFiltrados.map((funcionario) => (
                  <tr key={funcionario.id}>
                    <td>
                      <div className="funcionario-name">
                        <div className="funcionario-avatar">
                          {iniciais(funcionario.nome)}
                        </div>

                        <strong>{funcionario.nome}</strong>
                      </div>
                    </td>

                    <td>
                      <span className="funcionario-id">
                        #{funcionario.id}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`funcionario-role role-${funcionario.funcao.toLowerCase()}`}
                      >
                        {funcionario.funcao === "PROPRIETARIO" && (
                          <ShieldCheck size={13} />
                        )}
                        {nomeFuncao(funcionario.funcao)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalAberto && (
        <div
          className="funcionarios-modal-overlay"
          onClick={fecharModal}
        >
          <div
            className="funcionarios-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="funcionarios-modal-header">
              <div>
                <span className="eyebrow">CADASTRO DA EQUIPE</span>
                <h2>Novo funcionário</h2>
                <p>
                  Preencha os dados para adicionar alguém à equipe.
                </p>
              </div>

              <button
                className="funcionarios-close"
                onClick={fecharModal}
                disabled={salvando}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={cadastrarFuncionario}>
              <div className="funcionarios-field">
                <label htmlFor="funcionario-nome">
                  Nome completo
                </label>

                <input
                  id="funcionario-nome"
                  type="text"
                  maxLength={120}
                  placeholder="Ex.: João da Silva"
                  value={nome}
                  onChange={(event) => setNome(event.target.value)}
                  required
                />
              </div>

              <div className="funcionarios-field">
                <label htmlFor="funcionario-funcao">
                  Função
                </label>

                <select
                  id="funcionario-funcao"
                  value={funcao}
                  onChange={(event) => setFuncao(event.target.value)}
                  required
                >
                  {funcoes.map((item) => (
                    <option key={item.valor} value={item.valor}>
                      {item.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="funcionarios-password-info">
                <ShieldCheck size={18} />
                <p>
                  O cadastro exige autorização do proprietário.
                  Informe a senha para continuar.
                </p>
              </div>

              <div className="funcionarios-field">
                <label htmlFor="funcionario-senha">
                  Senha do proprietário
                </label>

                <input
                  id="funcionario-senha"
                  type="password"
                  placeholder="Digite a senha"
                  value={senhaProprietario}
                  onChange={(event) =>
                    setSenhaProprietario(event.target.value)
                  }
                  required
                />
              </div>

              {erroFormulario && (
                <div className="funcionarios-form-error">
                  <AlertCircle size={16} />
                  {erroFormulario}
                </div>
              )}

              <div className="funcionarios-modal-actions">
                <button
                  type="button"
                  className="funcionarios-cancel"
                  onClick={fecharModal}
                  disabled={salvando}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={salvando}
                >
                  <Plus size={16} />
                  {salvando ? "Cadastrando..." : "Cadastrar funcionário"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Funcionarios;
