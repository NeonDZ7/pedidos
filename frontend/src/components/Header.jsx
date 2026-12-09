
function Header({ paginaAtual }) {
  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>Visão geral</span>
        <span className="breadcrumb-divider">/</span>
        <strong>{paginaAtual}</strong>
      </div>
    </header>
  );
}

export default Header;
