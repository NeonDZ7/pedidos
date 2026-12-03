
import { useEffect, useState } from "react";
import { ClipboardList, Plus, Search } from "lucide-react";
import { buscarPedidos } from "../services/pedidoService";

function formatarData(data) {
  if (!data) return "Sem data";

  return new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR");
}

function formatarMoeda(valor) {
  return Number(valor ?? 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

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

function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");

  useEffect(() => {
    async function carregarPedidos() {
      try {
        const dados = await buscarPedidos();
        setPedidos(dados);
      } catch (error) {
        setErro(error.message);
      } finally {
        setCarregando(false);
      }
    }

    carregarPedidos();
  }, []);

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

        <button className="primary-button" type="button">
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
                          <small className="order-warning">Em risco</small>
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

export default Pedidos;
