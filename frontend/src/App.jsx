
import { useEffect, useState } from "react";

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

const menuItems = [
  { label: "Painel", icon: LayoutDashboard },
  { label: "Pedidos", icon: ClipboardList },
  { label: "Agenda", icon: CalendarDays },
  { label: "Produtos", icon: Package },
  { label: "Pagamentos", icon: Wallet },
  { label: "Alterações", icon: ArrowLeftRight },
  { label: "Funcionários", icon: Users },
  { label: "Configurações", icon: Settings },
];

function App() {
  const [painel, setPainel] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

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

  const formatarData = (data) => {
    if (!data) return "Sem data";

    return new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR");
  };

  const formatarMoeda = (valor) => {
    return Number(valor ?? 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  return (
    <div className="app">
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
          {menuItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`nav-item ${index === 0 ? "active" : ""}`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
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

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <Menu size={20} />
            <span>Visão geral</span>
            <span className="breadcrumb-divider">/</span>
            <strong>Painel</strong>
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

        <section className="page-content">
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
                        Status: {pedido.status} · Entrega:{" "}
                        {formatarData(pedido.dataEntrega)}
                      </p>
                      <p>
                        Saldo a receber: {formatarMoeda(pedido.saldo)}
                      </p>
                    </div>
                  </div>
                ))
              )}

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
                        Status: {pedido.status} · Entrega:{" "}
                        {formatarData(pedido.dataEntrega)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
