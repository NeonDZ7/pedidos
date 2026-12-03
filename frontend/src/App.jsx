
import { useEffect, useState } from "react";

import {
  BrowserRouter,
  NavLink,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  ClipboardList,
  CalendarDays,
  Package,
  Wallet,
  ArrowLeftRight,
  Users,
  Settings,
  Search,
  Bell,
  Plus,
  Menu,
} from "lucide-react";

import { apiGet } from "./services/api";
import "./App.css";

// ======================================================
// 1. CONFIGURAÇÕES DO MENU
// ======================================================

const menuItems = [
  { label: "Painel", icon: LayoutDashboard, path: "/" },
  { label: "Pedidos", icon: ClipboardList, path: "/pedidos" },
  { label: "Agenda", icon: CalendarDays, path: "/agenda" },
  { label: "Produtos", icon: Package, path: "/produtos" },
  { label: "Pagamentos", icon: Wallet, path: "/pagamentos" },
  { label: "Alterações", icon: ArrowLeftRight, path: "/alteracoes" },
  { label: "Funcionários", icon: Users, path: "/funcionarios" },
  { label: "Configurações", icon: Settings, path: "/configuracoes" },
];

// ======================================================
// 2. FUNÇÕES AUXILIARES
// ======================================================

// Formata datas para o padrão brasileiro
function formatarData(data) {
  if (!data) return "Sem data";

  return new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR");
}

// Formata valores monetários
function formatarMoeda(valor) {
  return Number(valor ?? 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// Traduz os status para exibição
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

// ======================================================
// 3. COMPONENTE DO PAINEL
// ======================================================

function Painel() {
  const [painel, setPainel] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  // Busca os dados do painel no back-end
  useEffect(() => {
    async function carregarPainel() {
      try {
        const dados = await apiGet("/painel");
        setPainel(dados);
      } catch (error) {
        setErro(error.message);
      } finally {
        setCarregando(false);
      }
    }

    carregarPainel();
  }, []);

  return (
    <>
      {/* Título do painel */}
      <div className="page-heading">
        <div>
          <span className="eyebrow">GESTÃO DE ENCOMENDAS</span>
          <h1>Painel</h1>
          <p>Acompanhe a situação dos pedidos e da produção.</p>
        </div>

        <button className="primary-button">
          <Plus size={18} />
          Novo pedido
        </button>
      </div>

      {/* Carregamento e erros */}
      {carregando && <p>Carregando dados do painel...</p>}

      {erro && (
        <div className="placeholder-card">
          <div>
            <h3>Não foi possível carregar o painel</h3>
            <p>{erro}</p>
            <p>Confira se o Spring Boot está rodando na porta 8080.</p>
          </div>
        </div>
      )}

      {/* Conteúdo recebido do back-end */}
      {painel && (
        <>
          <div className="welcome-card">
            <div>
              <span className="welcome-label">VISÃO GERAL</span>
              <h2>Bem-vindo ao sistema de pedidos.</h2>
              <p>
                Acompanhe pedidos, pagamentos, entregas e alterações
                em um só lugar.
              </p>
            </div>

            <div className="welcome-decoration">P</div>
          </div>

          {/* Indicadores da operação */}
          <div className="section-heading">
            <div>
              <h2>Resumo da operação</h2>
              <p>Informações atualizadas diretamente do sistema</p>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <span>Alterações pendentes</span>
              <strong>{painel.alteracoesPendentes}</strong>
              <small>Aguardando resposta da produção</small>
            </div>

            <div className="stat-card">
              <span>Pedidos em risco</span>
              <strong>{painel.emRisco.length}</strong>
              <small>Precisam de atenção</small>
            </div>

            <div className="stat-card">
              <span>Aguardando material</span>
              <strong>{painel.aguardandoMaterial.length}</strong>
              <small>Pedidos parados por material</small>
            </div>

            <div className="stat-card">
              <span>Entregas de hoje</span>
              <strong>{painel.entregasDeHoje.length}</strong>
              <small>Pedidos previstos para hoje</small>
            </div>
          </div>

          {/* Entregas de hoje */}
          <div className="section-heading">
            <div>
              <h2>Entregas de hoje</h2>
              <p>Pedidos programados para entrega nesta data</p>
            </div>
          </div>

          {painel.entregasDeHoje.length === 0 ? (
            <div className="placeholder-card">
              <p>Nenhuma entrega programada para hoje.</p>
            </div>
          ) : (
            painel.entregasDeHoje.map((pedido) => (
              <div className="placeholder-card" key={pedido.id}>
                <div className="placeholder-icon">
                  <ClipboardList size={23} />
                </div>

                <div>
                  <h3>
                    Pedido #{pedido.id} — {pedido.nomeCliente}
                  </h3>
                  <p>
                    Status: {formatarStatus(pedido.status)} · Entrega:{" "}
                    {formatarData(pedido.dataEntrega)}
                  </p>
                  <p>Saldo a receber: {formatarMoeda(pedido.saldo)}</p>
                </div>
              </div>
            ))
          )}

          {/* Pedidos em risco */}
          <div className="section-heading">
            <div>
              <h2>Pedidos em risco</h2>
              <p>Pedidos que precisam de atenção quanto ao prazo</p>
            </div>
          </div>

          {painel.emRisco.length === 0 ? (
            <div className="placeholder-card">
              <p>Nenhum pedido em risco no momento.</p>
            </div>
          ) : (
            painel.emRisco.map((pedido) => (
              <div className="placeholder-card" key={pedido.id}>
                <div className="placeholder-icon">
                  <CalendarDays size={23} />
                </div>

                <div>
                  <h3>
                    Pedido #{pedido.id} — {pedido.nomeCliente}
                  </h3>
                  <p>
                    Status: {formatarStatus(pedido.status)} · Entrega:{" "}
                    {formatarData(pedido.dataEntrega)}
                  </p>
                </div>
              </div>
            ))
          )}
        </>
      )}
    </>
  );
}

// ======================================================
// 4. PÁGINA DE PEDIDOS
// ======================================================

function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");

  // Busca os pedidos no back-end
  useEffect(() => {
    async function carregarPedidos() {
      try {
        const dados = await apiGet("/pedidos");
        setPedidos(dados);
      } catch (error) {
        setErro(error.message);
      } finally {
        setCarregando(false);
      }
    }

    carregarPedidos();
  }, []);

  // Filtra os pedidos por nome, número ou status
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
      {/* Cabeçalho da página */}
      <div className="page-heading">
        <div>
          <span className="eyebrow">GESTÃO DE ENCOMENDAS</span>
          <h1>Pedidos</h1>
          <p>Consulte e acompanhe todos os pedidos cadastrados.</p>
        </div>

        <button className="primary-button">
          <Plus size={18} />
          Novo pedido
        </button>
      </div>

      {/* Pesquisa e filtros */}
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

      {/* Carregamento */}
      {carregando && (
        <div className="orders-message">
          Carregando pedidos...
        </div>
      )}

      {/* Erro */}
      {erro && (
        <div className="orders-message orders-error">
          <strong>Não foi possível carregar os pedidos.</strong>
          <p>{erro}</p>
          <p>Confira se o Spring Boot está rodando na porta 8080.</p>
        </div>
      )}

      {/* Tabela de pedidos */}
      {!carregando && !erro && (
        <div className="orders-table-container">
          <div className="orders-table-header">
            <div>
              <h2>Todos os pedidos</h2>
              <p>
                {pedidosFiltrados.length} pedido(s) encontrado(s)
              </p>
            </div>
          </div>

          {pedidosFiltrados.length === 0 ? (
            <div className="orders-empty">
              <ClipboardList size={30} />
              <h3>Nenhum pedido encontrado</h3>
              <p>
                Tente alterar a pesquisa ou selecionar outro status.
              </p>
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
                          <small className="order-warning">
                            Em risco
                          </small>
                        )}
                      </td>

                      <td>{formatarData(pedido.dataEntrega)}</td>

                      <td>{formatarMoeda(pedido.valorTotal)}</td>

                      <td>{formatarMoeda(pedido.saldo)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </>
  );
}

// ======================================================
// 5. PÁGINAS PROVISÓRIAS
// ======================================================

function PaginaProvisoria({ titulo, descricao }) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">GESTÃO DE ENCOMENDAS</span>
        <h1>{titulo}</h1>
        <p>{descricao}</p>
      </div>
    </div>
  );
}

// ======================================================
// 6. APLICAÇÃO COM NAVEGAÇÃO
// ======================================================

function Sistema() {
  const location = useLocation();

  const paginaAtual =
    menuItems.find((item) => item.path === location.pathname) ||
    menuItems[0];

  return (
    <div className="app">
      {/* Menu lateral */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">P</div>

          <div>
            <h2>Pedidos</h2>
            <span>Gestão de encomendas</span>
          </div>
        </div>

        <div className="menu-label">MENU PRINCIPAL</div>

        <nav className="navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `nav-item ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-avatar">AD</div>

          <div className="user-info">
            <strong>Administrador</strong>
            <span>Proprietário</span>
          </div>

          <Settings size={18} className="footer-settings" />
        </div>
      </aside>

      {/* Área principal */}
      <main className="main-content">
        {/* Cabeçalho */}
        <header className="topbar">
          <div className="breadcrumb">
            <Menu size={20} />
            <span>Visão geral</span>
            <span className="breadcrumb-divider">/</span>
            <strong>{paginaAtual.label}</strong>
          </div>

          <div className="topbar-actions">
            <button className="icon-button">
              <Search size={19} />
            </button>

            <button className="icon-button">
              <Bell size={19} />
            </button>

            <div className="topbar-avatar">AD</div>
          </div>
        </header>

        {/* Conteúdo das páginas */}
        <section className="page-content">
          <Routes>
            <Route path="/" element={<Painel />} />

            <Route path="/pedidos" element={<Pedidos />} />

            <Route
              path="/agenda"
              element={
                <PaginaProvisoria
                  titulo="Agenda"
                  descricao="Acompanhe as entregas programadas."
                />
              }
            />

            <Route
              path="/produtos"
              element={
                <PaginaProvisoria
                  titulo="Produtos"
                  descricao="Gerencie o catálogo de produtos."
                />
              }
            />

            <Route
              path="/pagamentos"
              element={
                <PaginaProvisoria
                  titulo="Pagamentos"
                  descricao="Consulte pagamentos e saldos."
                />
              }
            />

            <Route
              path="/alteracoes"
              element={
                <PaginaProvisoria
                  titulo="Alterações"
                  descricao="Acompanhe as alterações dos pedidos."
                />
              }
            />

            <Route
              path="/funcionarios"
              element={
                <PaginaProvisoria
                  titulo="Funcionários"
                  descricao="Gerencie os funcionários do sistema."
                />
              }
            />

            <Route
              path="/configuracoes"
              element={
                <PaginaProvisoria
                  titulo="Configurações"
                  descricao="Configure os parâmetros do sistema."
                />
              }
            />

            <Route
              path="*"
              element={
                <PaginaProvisoria
                  titulo="Página não encontrada"
                  descricao="O endereço acessado não existe."
                />
              }
            />
          </Routes>
        </section>
      </main>
    </div>
  );
}

// ======================================================
// 7. INICIALIZAÇÃO DO REACT ROUTER
// ======================================================

function App() {
  return (
    <BrowserRouter>
      <Sistema />
    </BrowserRouter>
  );
}

export default App;
