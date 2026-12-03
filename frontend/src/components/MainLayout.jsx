
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

function MainLayout({ menuItems }) {
  const location = useLocation();

  const paginaAtual =
    menuItems.find((item) => item.path === location.pathname)?.label ||
    "Página não encontrada";

  return (
    <div className="app">
      <Sidebar menuItems={menuItems} />

      <main className="main-content">
        <Header paginaAtual={paginaAtual} />

        <section className="page-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default MainLayout;
