
import { NavLink } from "react-router-dom";
import { Settings } from "lucide-react";

function Sidebar({ menuItems }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">E</div>
        <span>Encomendas</span>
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
        <div className="user-avatar">A</div>

        <div className="user-info">
          <strong>Roberto Ferreira</strong>
          <span>Proprietário</span>
        </div>

        <Settings className="footer-settings" size={18} />
      </div>
    </aside>
  );
}

export default Sidebar;
