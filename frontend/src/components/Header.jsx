
import { Bell, Menu, Search } from "lucide-react";

function Header({ paginaAtual }) {
  return (
    <header className="topbar">
      <div className="breadcrumb">
        <Menu size={20} />
        <span>Visão geral</span>
        <span className="breadcrumb-divider">/</span>
        <strong>{paginaAtual}</strong>
      </div>

      <div className="topbar-actions">
        <button className="icon-button" type="button" aria-label="Pesquisar">
          <Search size={19} />
        </button>

        <button className="icon-button" type="button" aria-label="Notificações">
          <Bell size={19} />
        </button>

        <div className="topbar-avatar">AD</div>
      </div>
    </header>
  );
}

export default Header;
