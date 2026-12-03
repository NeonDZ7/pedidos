
import { useEffect, useState } from "react";
import {
  Package,
  Plus,
  Search,
  Pencil,
  X,
  Check,
  Power,
} from "lucide-react";

import {
  buscarProdutos,
  criarProduto,
  atualizarProduto,
} from "../services/produtoService";

function formatarMoeda(valor) {
  return Number(valor ?? 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("TODOS");

  const [modalAberto, setModalAberto] = useState(false);
  const [produtoEditando, setProdutoEditando] = useState(null);

  const [nome, setNome] = useState("");
  const [precoBase, setPrecoBase] = useState("");
  const [ativo, setAtivo] = useState(true);

  const [salvando, setSalvando] = useState(false);
  const [erroFormulario, setErroFormulario] = useState("");

  async function carregarProdutos() {
    try {
      setCarregando(true);
      setErro("");

      const dados = await buscarProdutos();
      setProdutos(dados);
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarProdutos();
  }, []);

  function abrirCadastro() {
    setProdutoEditando(null);
    setNome("");
    setPrecoBase("");
    setAtivo(true);
    setErroFormulario("");
    setModalAberto(true);
  }

  function abrirEdicao(produto) {
    setProdutoEditando(produto);
    setNome(produto.nome);
    setPrecoBase(String(produto.precoBase));
    setAtivo(produto.ativo);
    setErroFormulario("");
    setModalAberto(true);
  }

  async function handleSalvar(event) {
    event.preventDefault();

    if (!nome.trim() || precoBase === "") {
      setErroFormulario("Preencha o nome e o preço do produto.");
      return;
    }

    const preco = Number(precoBase.replace(",", "."));

    if (!Number.isFinite(preco) || preco < 0) {
      setErroFormulario("Informe um preço válido.");
      return;
    }

    const dados = {
      nome: nome.trim(),
      precoBase: preco,
      ativo,
    };

    try {
      setSalvando(true);
      setErroFormulario("");

      if (produtoEditando) {
        await atualizarProduto(produtoEditando.id, dados);
      } else {
        await criarProduto(dados);
      }

      setModalAberto(false);
      await carregarProdutos();
    } catch (error) {
      setErroFormulario(error.message);
    } finally {
      setSalvando(false);
    }
  }

  async function handleAlterarStatus(produto) {
    const novoStatus = !produto.ativo;

    try {
      await atualizarProduto(produto.id, {
        nome: produto.nome,
        precoBase: produto.precoBase,
        ativo: novoStatus,
      });

      await carregarProdutos();
    } catch (error) {
      setErro(error.message);
    }
  }

  const produtosFiltrados = produtos.filter((produto) => {
    const correspondeBusca =
      produto.nome.toLowerCase().includes(busca.toLowerCase()) ||
      String(produto.id).includes(busca);

    const correspondeStatus =
      filtroStatus === "TODOS" ||
      (filtroStatus === "ATIVOS" && produto.ativo) ||
      (filtroStatus === "INATIVOS" && !produto.ativo);

    return correspondeBusca && correspondeStatus;
  });

  const totalAtivos = produtos.filter((produto) => produto.ativo).length;
  const totalInativos = produtos.length - totalAtivos;

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">GESTÃO DE ENCOMENDAS</span>
          <h1>Produtos</h1>
          <p>
            Gerencie os produtos disponíveis para os pedidos.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={abrirCadastro}
        >
          <Plus size={18} />
          Novo produto
        </button>
      </div>

      <div className="product-stats">
        <div className="product-stat-card">
          <div className="product-stat-icon">
            <Package size={20} />
          </div>
          <div>
            <span>Total de produtos</span>
            <strong>{produtos.length}</strong>
          </div>
        </div>

        <div className="product-stat-card">
          <div className="product-stat-icon">
            <Check size={20} />
          </div>
          <div>
            <span>Produtos ativos</span>
            <strong>{totalAtivos}</strong>
          </div>
        </div>

        <div className="product-stat-card">
          <div className="product-stat-icon">
            <Power size={20} />
          </div>
          <div>
            <span>Produtos inativos</span>
            <strong>{totalInativos}</strong>
          </div>
        </div>
      </div>

      <div className="products-toolbar">
        <div className="products-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Buscar produto por nome ou código..."
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
          />
        </div>

        <select
          value={filtroStatus}
          onChange={(event) => setFiltroStatus(event.target.value)}
        >
          <option value="TODOS">Todos os produtos</option>
          <option value="ATIVOS">Somente ativos</option>
          <option value="INATIVOS">Somente inativos</option>
        </select>
      </div>

      {carregando && (
        <div className="products-message">
          Carregando produtos...
        </div>
      )}

      {erro && (
        <div className="products-message products-error">
          <strong>Não foi possível carregar os produtos.</strong>
          <p>{erro}</p>
          <button onClick={carregarProdutos}>
            Tentar novamente
          </button>
        </div>
      )}

      {!carregando && !erro && (
        <div className="products-table-container">
          <div className="products-table-header">
            <div>
              <h2>Catálogo de produtos</h2>
              <p>
                {produtosFiltrados.length} produto(s) encontrado(s)
              </p>
            </div>
          </div>

          {produtosFiltrados.length === 0 ? (
            <div className="products-empty">
              <Package size={32} />
              <h3>Nenhum produto encontrado</h3>
              <p>
                Tente alterar a pesquisa ou cadastrar um novo produto.
              </p>
            </div>
          ) : (
            <div className="products-table-scroll">
              <table className="products-table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Produto</th>
                    <th>Preço base</th>
                    <th>Situação</th>
                    <th>Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {produtosFiltrados.map((produto) => (
                    <tr key={produto.id}>
                      <td className="product-id">
                        #{produto.id}
                      </td>

                      <td>
                        <strong>{produto.nome}</strong>
                      </td>

                      <td>{formatarMoeda(produto.precoBase)}</td>

                      <td>
                        <span
                          className={`product-status ${
                            produto.ativo ? "product-active" : "product-inactive"
                          }`}
                        >
                          {produto.ativo ? "Ativo" : "Inativo"}
                        </span>
                      </td>

                      <td>
                        <div className="product-actions">
                          <button
                            onClick={() => abrirEdicao(produto)}
                            title="Editar produto"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleAlterarStatus(produto)}
                            title={
                              produto.ativo
                                ? "Desativar produto"
                                : "Ativar produto"
                            }
                          >
                            <Power size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {modalAberto && (
        <div
          className="products-modal-overlay"
          onClick={() => setModalAberto(false)}
        >
          <div
            className="products-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="products-modal-header">
              <div>
                <span className="eyebrow">CATÁLOGO</span>
                <h2>
                  {produtoEditando ? "Editar produto" : "Novo produto"}
                </h2>
                <p>
                  Informe os dados do produto.
                </p>
              </div>

              <button
                className="products-close-button"
                onClick={() => setModalAberto(false)}
                aria-label="Fechar"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSalvar}>
              <label>Nome do produto</label>
              <input
                type="text"
                maxLength={120}
                placeholder="Ex.: Camiseta personalizada"
                value={nome}
                onChange={(event) => setNome(event.target.value)}
                required
              />

              <label>Preço base (R$)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0,00"
                value={precoBase}
                onChange={(event) => setPrecoBase(event.target.value)}
                required
              />

              <label className="product-active-label">
                <input
                  type="checkbox"
                  checked={ativo}
                  onChange={(event) => setAtivo(event.target.checked)}
                />
                Produto ativo
              </label>

              {erroFormulario && (
                <p className="products-form-error">
                  {erroFormulario}
                </p>
              )}

              <div className="products-modal-actions">
                <button
                  type="button"
                  className="products-cancel-button"
                  onClick={() => setModalAberto(false)}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={salvando}
                >
                  {salvando ? "Salvando..." : "Salvar produto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Produtos;
