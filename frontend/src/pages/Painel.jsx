
import { useEffect, useState } from "react";
import { CalendarDays, ClipboardList } from "lucide-react";

import { buscarPainel } from "../services/painelService";

// Formata datas para o padrão brasileiro.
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

// Traduz os status internos para nomes mais fáceis de entender.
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

function Painel() {
  const [painel, setPainel] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  // Busca os dados do painel assim que a página é aberta.
  useEffect(() => {
    async function carregarPainel() {
      try {
        const dados = await buscarPainel();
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
      <div className="page-heading">
        <div>
          <span className="eyebrow">GESTÃO DE ENCOMENDAS</span>
          <h1>Painel</h1>
          <p>Acompanhe a situação dos pedidos e da produção.</p>
        </div>
      </div>

      {carregando && (
        <p className="panel-loading">Carregando dados do painel...</p>
      )}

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
                    Status: {formatarStatus(pedido.status)} · Entrega:{" "}
                    {formatarData(pedido.dataEntrega)}
                  </p>
                  <p>Saldo a receber: {formatarMoeda(pedido.saldo)}</p>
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

export default Painel;
