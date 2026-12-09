import { useEffect, useState } from "react";
import {
  ClipboardList,
  Plus,
  Search,
  X,
  Trash2,
  Eye,
} from "lucide-react";

import {
  buscarPedidos,
  buscarPedidoPorId,
  criarPedido,
} from "../services/pedidoService";
import { buscarFuncionarios } from "../services/funcionarioService";
import { buscarProdutos } from "../services/produtoService";

// Formata datas para o padrão brasileiro sem alterar o valor original.
function formatarData(data) {
  if (!data) return "Sem data";
  return new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR");
}

// Converte valores numéricos para o formato de moeda brasileiro.
function formatarMoeda(valor) {
  return Number(valor ?? 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// Traduz os status internos do sistema para nomes mais fáceis de entender.
function formatarStatus(status) {
  const nomes = {
    RECEBIDO: "Recebido",
    CONFIRMADO: "Confirmado",
    EM_PRODUCAO: "Em produção",
    AGUARDANDO_MATERIAL: "Aguardando material",
    PRONTO: "Pronto",
    ENTREGUE: "Entregue",
    CANCELADO: "Cancelado",
  };

  return nomes[status] || status;
}

// Retorna a data atual no formato exigido pelo campo HTML date.
function dataAtual() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

// Aplica a máscara de telefone enquanto o usuário digita.
function formatarTelefone(valor) {
  const numeros = valor.replace(/\D/g, "").slice(0, 11);

  if (numeros.length === 0) return "";
  if (numeros.length <= 2) return `(${numeros}`;
  if (numeros.length <= 3) {
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`;
  }
  if (numeros.length <= 7) {
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 3)} ${numeros.slice(3)}`;
  }

  return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 3)} ${numeros.slice(3, 7)}-${numeros.slice(7)}`;
}

// Aplica a máscara de CEP no campo de endereço.
function formatarCep(valor) {
  const numeros = valor.replace(/\D/g, "").slice(0, 8);

  if (numeros.length <= 5) return numeros;

  return `${numeros.slice(0, 5)}-${numeros.slice(5)}`;
}

// Componente reutilizado para organizar as seções dos detalhes do pedido.
function SecaoDetalhes({ titulo, children }) {
  return (
    <section className="pedido-detalhes-secao">
      <h3>{titulo}</h3>
      {children}
    </section>
  );
}

// Exibe uma informação com seu título e respectivo valor.
function LinhaDetalhes({ titulo, valor }) {
  return (
    <p className="pedido-detalhes-linha">
      <span>{titulo}</span>
      <strong>{valor}</strong>
    </p>
  );
}

function Pedidos() {
  // Dados da listagem e controles de carregamento e pesquisa.
  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");

  // Dados e controles do formulário de cadastro.
  const [modalAberto, setModalAberto] = useState(false);
  const [funcionarios, setFuncionarios] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [salvando, setSalvando] = useState(false);
  const [erroFormulario, setErroFormulario] = useState("");

  // Dados e controles da janela de detalhes.
  const [pedidoSelecionado, setPedidoSelecionado] = useState(null);
  const [carregandoDetalhes, setCarregandoDetalhes] = useState(false);
  const [erroDetalhes, setErroDetalhes] = useState("");

  // Informações principais do cliente e da entrega.
  const [nomeCliente, setNomeCliente] = useState("");
  const [contatoCliente, setContatoCliente] = useState("");
  const [canalOrigem, setCanalOrigem] = useState("WHATSAPP");
  const [dataEntrega, setDataEntrega] = useState(dataAtual());
  const [tipoEntrega, setTipoEntrega] = useState("RETIRADA");
  const [funcionarioId, setFuncionarioId] = useState("");

  // Campos utilizados quando o pedido será entregue em um endereço.
  const [cep, setCep] = useState("");
  const [rua, setRua] = useState("");
  const [numero, setNumero] = useState("");
  const [complemento, setComplemento] = useState("");
  const [bairro, setBairro] = useState("");
  const [cidade, setCidade] = useState("");
  const [uf, setUf] = useState("");
  const [observacoes, setObservacoes] = useState("");

  // Cada pedido começa com um item para facilitar o preenchimento.
  const [itens, setItens] = useState([
    { produtoId: "", quantidade: 1, personalizacao: "" },
  ]);

  // Busca os pedidos cadastrados no backend.
  async function carregarPedidos() {
    try {
      setCarregando(true);
      setErro("");

      const dados = await buscarPedidos();
      setPedidos(dados);
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  // Carrega a listagem assim que a página é aberta.
  useEffect(() => {
    carregarPedidos();
  }, []);

  // Busca os dados completos de um pedido para exibir seus detalhes.
  async function visualizarPedido(id) {
    setPedidoSelecionado(null);
    setErroDetalhes("");
    setCarregandoDetalhes(true);

    try {
      const dados = await buscarPedidoPorId(id);
      setPedidoSelecionado(dados);
    } catch (error) {
      setErroDetalhes(error.message);
    } finally {
      setCarregandoDetalhes(false);
    }
  }

  // Abre o formulário e carrega funcionários e produtos ativos.
  async function abrirModal() {
    setErroFormulario("");
    setModalAberto(true);

    try {
      const [listaFuncionarios, listaProdutos] = await Promise.all([
        buscarFuncionarios(),
        buscarProdutos(true),
      ]);

      setFuncionarios(listaFuncionarios);
      setProdutos(listaProdutos);
    } catch (error) {
      setErroFormulario(
        `Não foi possível carregar funcionários e produtos: ${error.message}`
      );
    }
  }

  // Fecha o formulário somente quando não existe um cadastro em andamento.
  function fecharModal() {
    if (salvando) return;

    setModalAberto(false);
    setErroFormulario("");
  }

  // Adiciona uma nova linha de produto ao pedido.
  function adicionarItem() {
    setItens([
      ...itens,
      { produtoId: "", quantidade: 1, personalizacao: "" },
    ]);
  }

  // Remove um produto, mantendo pelo menos um item no formulário.
  function removerItem(indice) {
    if (itens.length === 1) return;

    setItens(itens.filter((_, index) => index !== indice));
  }

  // Atualiza somente o campo alterado do item selecionado.
  function atualizarItem(indice, campo, valor) {
    setItens(
      itens.map((item, index) =>
        index === indice ? { ...item, [campo]: valor } : item
      )
    );
  }

  // Valida os campos, monta os dados e envia o novo pedido ao backend.
  async function cadastrarPedido(event) {
    event.preventDefault();

    if (!funcionarioId) {
      setErroFormulario("Selecione o funcionário responsável pelo cadastro.");
      return;
    }

    if (contatoCliente.replace(/\D/g, "").length !== 11) {
      setErroFormulario("Informe um telefone com exatamente 11 números.");
      return;
    }

    if (itens.some((item) => !item.produtoId || item.quantidade < 1)) {
      setErroFormulario(
        "Selecione um produto e informe uma quantidade válida para cada item."
      );
      return;
    }

    if (
      tipoEntrega === "ENTREGA" &&
      (!cep.trim() ||
        cep.replace(/\D/g, "").length !== 8 ||
        !rua.trim() ||
        !numero.trim() ||
        !complemento.trim() ||
        !bairro.trim() ||
        !cidade.trim() ||
        !uf.trim())
    ) {
      setErroFormulario(
        "Preencha todos os campos do endereço e informe um CEP válido com 8 números."
      );
      return;
    }

    // Organiza os dados no formato esperado pelo endpoint de cadastro.
    const dados = {
      nomeCliente: nomeCliente.trim(),
      contatoCliente: contatoCliente.replace(/\D/g, ""),
      canalOrigem,
      dataEntrega,
      tipoEntrega,
      endereco:
        tipoEntrega === "ENTREGA"
          ? {
              cep: cep.replace(/\D/g, ""),
              rua: rua.trim(),
              numero: numero.trim(),
              complemento: complemento.trim(),
              bairro: bairro.trim(),
              cidade: cidade.trim(),
              uf: uf.trim().toUpperCase(),
            }
          : null,
      observacoes: observacoes.trim(),
      itens: itens.map((item) => ({
        produtoId: Number(item.produtoId),
        quantidade: Number(item.quantidade),
        personalizacao: item.personalizacao.trim(),
      })),
    };

    try {
      setSalvando(true);
      setErroFormulario("");

      await criarPedido(dados, funcionarioId);

      // Limpa o formulário após o cadastro ser confirmado.
      setModalAberto(false);
      setNomeCliente("");
      setContatoCliente("");
      setCanalOrigem("WHATSAPP");
      setDataEntrega(dataAtual());
      setTipoEntrega("RETIRADA");
      setFuncionarioId("");
      setCep("");
      setRua("");
      setNumero("");
      setComplemento("");
      setBairro("");
      setCidade("");
      setUf("");
      setObservacoes("");
      setItens([{ produtoId: "", quantidade: 1, personalizacao: "" }]);

      // Atualiza a tabela para mostrar o pedido recém-cadastrado.
      await carregarPedidos();
    } catch (error) {
      setErroFormulario(error.message);
    } finally {
      setSalvando(false);
    }
  }

  // Aplica os filtros de pesquisa por número, cliente e status.
  const pedidosFiltrados = pedidos.filter((pedido) => {
    const termo = busca.toLowerCase();

    const correspondeBusca =
      String(pedido.id).includes(termo) ||
      pedido.nomeCliente?.toLowerCase().includes(termo);

    const correspondeStatus =
      filtroStatus === "" || pedido.status === filtroStatus;

    return correspondeBusca && correspondeStatus;
  });

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">GESTÃO DE ENCOMENDAS</span>
          <h1>Pedidos</h1>
          <p>Consulte e acompanhe todos os pedidos cadastrados.</p>
        </div>

        <button className="primary-button" type="button" onClick={abrirModal}>
          <Plus size={18} />
          Novo pedido
        </button>
      </div>

      <div className="orders-toolbar">
        <div className="orders-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Buscar por cliente ou número do pedido..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        <select
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value)}
        >
          <option value="">Todos os status</option>
          <option value="RECEBIDO">Recebido</option>
          <option value="CONFIRMADO">Confirmado</option>
          <option value="EM_PRODUCAO">Em produção</option>
          <option value="AGUARDANDO_MATERIAL">Aguardando material</option>
          <option value="PRONTO">Pronto</option>
          <option value="ENTREGUE">Entregue</option>
          <option value="CANCELADO">Cancelado</option>
        </select>
      </div>

      {carregando && (
        <div className="orders-message">Carregando pedidos...</div>
      )}

      {erro && (
        <div className="orders-message orders-error">
          <strong>Não foi possível carregar os pedidos.</strong>
          <p>{erro}</p>
          <p>Confira se o Spring Boot está rodando na porta 8080.</p>
        </div>
      )}

      {!carregando && !erro && (
        <div className="orders-table-container">
          <div className="orders-table-header">
            <div>
              <h2>Todos os pedidos</h2>
              <p>{pedidosFiltrados.length} pedido(s) encontrado(s)</p>
            </div>
          </div>

          {pedidosFiltrados.length === 0 ? (
            <div className="orders-empty">
              <ClipboardList size={30} />
              <h3>Nenhum pedido encontrado</h3>
              <p>Tente alterar a pesquisa ou selecionar outro status.</p>
            </div>
          ) : (
            <div className="orders-table-scroll">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Pedido</th>
                    <th>Cliente</th>
                    <th>Status</th>
                    <th>Entrega</th>
                    <th>Valor total</th>
                    <th>Saldo</th>
                    <th>Visualizar</th>
                  </tr>
                </thead>

                <tbody>
                  {pedidosFiltrados.map((pedido) => (
                    <tr key={pedido.id}>
                      <td className="order-id">#{pedido.id}</td>

                      <td>
                        <strong>{pedido.nomeCliente}</strong>
                        {pedido.temAlteracaoPendente && (
                          <small className="order-warning">
                            Alteração pendente
                          </small>
                        )}
                      </td>

                      <td>
                        <span
                          className={`order-status status-${pedido.status?.toLowerCase()}`}
                        >
                          {formatarStatus(pedido.status)}
                        </span>

                        {pedido.emRisco && (
                          <small className="order-warning">Em risco</small>
                        )}
                      </td>

                      <td>{formatarData(pedido.dataEntrega)}</td>
                      <td>{formatarMoeda(pedido.valorTotal)}</td>
                      <td>{formatarMoeda(pedido.saldo)}</td>

                      <td>
                        <button
                          type="button"
                          className="funcionarios-cancel pedido-botao-visualizar"
                          onClick={() => visualizarPedido(pedido.id)}
                        >
                          <Eye size={16} />
                          Visualizar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Janela de cadastro de um novo pedido. */}
      {modalAberto && (
        <div
          className="funcionarios-modal-overlay"
          onClick={fecharModal}
        >
          <div
            className="funcionarios-modal pedido-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="funcionarios-modal-header">
              <div>
                <span className="eyebrow">GESTÃO DE ENCOMENDAS</span>
                <h2>Novo pedido</h2>
                <p>Preencha os dados para registrar uma nova encomenda.</p>
              </div>

              <button
                className="funcionarios-close"
                type="button"
                onClick={fecharModal}
                disabled={salvando}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={cadastrarPedido}>
              <div className="funcionarios-field">
                <label>Nome do cliente</label>
                <input
                  value={nomeCliente}
                  onChange={(e) => setNomeCliente(e.target.value)}
                  maxLength={120}
                  required
                />
              </div>

              <div className="funcionarios-field">
                <label>Contato do cliente</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={contatoCliente}
                  onChange={(e) =>
                    setContatoCliente(formatarTelefone(e.target.value))
                  }
                  maxLength={16}
                  placeholder="(00) 9 0000-0000"
                  required
                />
              </div>

              <div className="funcionarios-field">
                <label>Canal de origem</label>
                <select
                  value={canalOrigem}
                  onChange={(e) => setCanalOrigem(e.target.value)}
                >
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="INSTAGRAM">Instagram</option>
                  <option value="PRESENCIAL">Presencial</option>
                </select>
              </div>

              <div className="funcionarios-field">
                <label>Data de entrega</label>
                <input
                  type="date"
                  value={dataEntrega}
                  onChange={(e) => setDataEntrega(e.target.value)}
                  min={dataAtual()}
                  required
                />
              </div>

              <div className="funcionarios-field">
                <label>Tipo de entrega</label>
                <select
                  value={tipoEntrega}
                  onChange={(e) => setTipoEntrega(e.target.value)}
                >
                  <option value="RETIRADA">Retirada</option>
                  <option value="ENTREGA">Entrega</option>
                </select>
              </div>

              {tipoEntrega === "ENTREGA" && (
                <>
                  <h3 className="pedido-endereco-titulo">
                    Endereço de entrega
                  </h3>

                  <div className="funcionarios-field">
                    <label>CEP</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cep}
                      onChange={(e) => setCep(formatarCep(e.target.value))}
                      maxLength={9}
                      placeholder="00000-000"
                      required
                    />
                  </div>

                  <div className="funcionarios-field">
                    <label>Rua</label>
                    <input
                      value={rua}
                      onChange={(e) => setRua(e.target.value)}
                      required
                    />
                  </div>

                  <div className="funcionarios-field">
                    <label>Número</label>
                    <input
                      value={numero}
                      onChange={(e) => setNumero(e.target.value)}
                      required
                    />
                  </div>

                  <div className="funcionarios-field">
                    <label>Complemento</label>
                    <input
                      value={complemento}
                      onChange={(e) => setComplemento(e.target.value)}
                      required
                    />
                  </div>

                  <div className="funcionarios-field">
                    <label>Bairro</label>
                    <input
                      value={bairro}
                      onChange={(e) => setBairro(e.target.value)}
                      required
                    />
                  </div>

                  <div className="funcionarios-field">
                    <label>Cidade</label>
                    <input
                      value={cidade}
                      onChange={(e) => setCidade(e.target.value)}
                      required
                    />
                  </div>

                  <div className="funcionarios-field">
                    <label>UF</label>
                    <input
                      value={uf}
                      onChange={(e) => setUf(e.target.value.toUpperCase())}
                      maxLength={2}
                      required
                    />
                  </div>
                </>
              )}

              <h3 className="pedido-itens-titulo">Produtos do pedido</h3>

              {itens.map((item, indice) => (
                <div key={indice} className="pedido-item">
                  <div className="pedido-item-cabecalho">
                    <strong>Item {indice + 1}</strong>

                    <button
                      type="button"
                      className="funcionarios-close"
                      onClick={() => removerItem(indice)}
                      disabled={itens.length === 1}
                      title="Remover item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="funcionarios-field">
                    <label>Produto</label>
                    <select
                      value={item.produtoId}
                      onChange={(e) =>
                        atualizarItem(indice, "produtoId", e.target.value)
                      }
                      required
                    >
                      <option value="">Selecione um produto</option>
                      {produtos.map((produto) => (
                        <option key={produto.id} value={produto.id}>
                          {produto.nome} - {formatarMoeda(produto.precoBase)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="funcionarios-field">
                    <label>Quantidade</label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantidade}
                      onChange={(e) =>
                        atualizarItem(indice, "quantidade", e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="funcionarios-field">
                    <label>Personalização</label>
                    <input
                      value={item.personalizacao}
                      onChange={(e) =>
                        atualizarItem(indice, "personalizacao", e.target.value)
                      }
                      maxLength={500}
                      placeholder="Opcional"
                    />
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="funcionarios-cancel"
                onClick={adicionarItem}
              >
                <Plus size={15} />
                Adicionar outro produto
              </button>

              <div className="funcionarios-field">
                <label>Observações</label>
                <input
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  maxLength={500}
                  placeholder="Informações adicionais (opcional)"
                />
              </div>

              <div className="funcionarios-field">
                <label>Funcionário responsável pelo cadastro</label>
                <select
                  value={funcionarioId}
                  onChange={(e) => setFuncionarioId(e.target.value)}
                  required
                >
                  <option value="">Selecione um funcionário</option>
                  {funcionarios.map((funcionario) => (
                    <option key={funcionario.id} value={funcionario.id}>
                      {funcionario.nome} - {funcionario.funcao}
                    </option>
                  ))}
                </select>
              </div>

              {erroFormulario && (
                <div className="funcionarios-form-error">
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
                  {salvando ? "Cadastrando..." : "Cadastrar pedido"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Janela com as informações completas do pedido selecionado. */}
      {(pedidoSelecionado || carregandoDetalhes || erroDetalhes) && (
        <div
          className="funcionarios-modal-overlay"
          onClick={() => {
            setPedidoSelecionado(null);
            setErroDetalhes("");
          }}
        >
          <div
            className="funcionarios-modal pedido-modal pedido-modal-detalhes"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="funcionarios-modal-header">
              <div>
                <span className="eyebrow">DETALHES DA ENCOMENDA</span>
                <h2>
                  {pedidoSelecionado
                    ? `Pedido #${pedidoSelecionado.id}`
                    : "Visualizar pedido"}
                </h2>
              </div>

              <button
                className="funcionarios-close"
                type="button"
                onClick={() => {
                  setPedidoSelecionado(null);
                  setErroDetalhes("");
                }}
              >
                <X size={20} />
              </button>
            </div>

            {carregandoDetalhes && (
              <div className="orders-message">Carregando detalhes...</div>
            )}

            {erroDetalhes && (
              <div className="funcionarios-form-error">
                Não foi possível carregar o pedido: {erroDetalhes}
              </div>
            )}

            {pedidoSelecionado && (
              <div className="pedido-detalhes-conteudo">
                <div className="pedido-detalhes-resumo">
                  <div>
                    <span className="pedido-detalhes-legenda">PEDIDO</span>
                    <h2 className="pedido-detalhes-numero">
                      #{pedidoSelecionado.id}
                    </h2>
                  </div>

                  <span
                    className={`order-status status-${pedidoSelecionado.status?.toLowerCase()}`}
                  >
                    {formatarStatus(pedidoSelecionado.status)}
                  </span>
                </div>

                <SecaoDetalhes titulo="Informações do cliente">
                  <LinhaDetalhes
                    titulo="Nome"
                    valor={pedidoSelecionado.nomeCliente || "Não informado"}
                  />
                  <LinhaDetalhes
                    titulo="Contato"
                    valor={pedidoSelecionado.contatoCliente || "Não informado"}
                  />
                  <LinhaDetalhes
                    titulo="Origem"
                    valor={pedidoSelecionado.canalOrigem || "Não informado"}
                  />
                </SecaoDetalhes>

                <SecaoDetalhes titulo="Entrega">
                  <LinhaDetalhes
                    titulo="Data"
                    valor={formatarData(pedidoSelecionado.dataEntrega)}
                  />
                  <LinhaDetalhes
                    titulo="Tipo"
                    valor={
                      pedidoSelecionado.tipoEntrega === "ENTREGA"
                        ? "Entrega"
                        : "Retirada"
                    }
                  />

                  {pedidoSelecionado.tipoEntrega === "ENTREGA" && (
                    <>
                      <LinhaDetalhes
                        titulo="CEP"
                        valor={pedidoSelecionado.endereco?.cep || "Não informado"}
                      />
                      <LinhaDetalhes
                        titulo="Endereço"
                        valor={
                          [
                            pedidoSelecionado.endereco?.rua,
                            pedidoSelecionado.endereco?.numero,
                            pedidoSelecionado.endereco?.complemento,
                            pedidoSelecionado.endereco?.bairro,
                            pedidoSelecionado.endereco?.cidade,
                            pedidoSelecionado.endereco?.uf,
                          ]
                            .filter(Boolean)
                            .join(", ") || "Não informado"
                        }
                      />
                    </>
                  )}
                </SecaoDetalhes>

                <SecaoDetalhes titulo="Produtos">
                  {pedidoSelecionado.itens?.length ? (
                    <div className="pedido-detalhes-lista">
                      {pedidoSelecionado.itens.map((item) => (
                        <div key={item.id} className="pedido-detalhes-produto">
                          <strong>{item.produtoNome}</strong>

                          <div className="pedido-detalhes-produto-info">
                            <LinhaDetalhes
                              titulo="Quantidade"
                              valor={item.quantidade}
                            />
                            <LinhaDetalhes
                              titulo="Valor unitário"
                              valor={formatarMoeda(item.valorUnitario)}
                            />
                            <LinhaDetalhes
                              titulo="Subtotal"
                              valor={formatarMoeda(item.subtotal)}
                            />
                            <LinhaDetalhes
                              titulo="Personalização"
                              valor={item.personalizacao || "Nenhuma"}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="pedido-detalhes-vazio">
                      Nenhum produto informado.
                    </p>
                  )}
                </SecaoDetalhes>

                <SecaoDetalhes titulo="Financeiro">
                  <LinhaDetalhes
                    titulo="Valor total"
                    valor={formatarMoeda(pedidoSelecionado.valorTotal)}
                  />
                  <LinhaDetalhes
                    titulo="Total pago"
                    valor={formatarMoeda(pedidoSelecionado.totalPago)}
                  />

                  <div className="pedido-detalhes-saldo">
                    <LinhaDetalhes
                      titulo="Saldo restante"
                      valor={formatarMoeda(pedidoSelecionado.saldo)}
                    />
                  </div>
                </SecaoDetalhes>

                <SecaoDetalhes titulo="Outras informações">
                  <LinhaDetalhes
                    titulo="Registrado por"
                    valor={pedidoSelecionado.registradoPor || "Não informado"}
                  />

                  <div className="pedido-detalhes-observacoes">
                    <span>Observações</span>
                    <p>
                      {pedidoSelecionado.observacoes || "Nenhuma observação."}
                    </p>
                  </div>
                </SecaoDetalhes>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default Pedidos;
