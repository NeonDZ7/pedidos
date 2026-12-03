
import {
  BrowserRouter,
  Routes,
  Route,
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
} from "lucide-react";

import MainLayout from "./components/MainLayout";

import Painel from "./pages/Painel";
import Pedidos from "./pages/Pedidos";
import Agenda from "./pages/Agenda";
import Produtos from "./pages/Produtos";
import Pagamentos from "./pages/Pagamentos";
import Alteracoes from "./pages/Alteracoes";
import Funcionarios from "./pages/Funcionarios";
import Configuracoes from "./pages/Configuracoes";
import PaginaProvisoria from "./pages/PaginaProvisoria";

import "./App.css";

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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout menuItems={menuItems} />}>
          <Route path="/" element={<Painel />} />
          <Route path="/pedidos" element={<Pedidos />} />
          <Route path="/agenda" element={<Agenda />} />
          <Route path="/produtos" element={<Produtos />} />
          <Route path="/pagamentos" element={<Pagamentos />} />
          <Route path="/alteracoes" element={<Alteracoes />} />
          <Route path="/funcionarios" element={<Funcionarios />} />
          <Route path="/configuracoes" element={<Configuracoes />} />

          <Route
            path="*"
            element={
              <PaginaProvisoria
                titulo="Página não encontrada"
                descricao="O endereço acessado não existe."
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
