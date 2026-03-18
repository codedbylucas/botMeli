import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, Send, History, Settings, LogOut, Activity } from 'lucide-react';

// Pages (to be implemented)
import Dashboard from './pages/Dashboard';
import Groups from './pages/Groups';
import Templates from './pages/Templates';
import Offers from './pages/Offers';
import Connection from './pages/Connection';
import Logs from './pages/Logs';

const SidebarItem = ({ to, icon: Icon, label }) => (
    <NavLink
        to={to}
        className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
    >
        <Icon size={20} />
        <span>{label}</span>
    </NavLink>
);

function App() {
    return (
        <Router>
            <div className="app-container">
                <aside className="sidebar">
                    <div className="sidebar-header">
                        <div className="logo">
                            <Send size={28} color="var(--primary)" />
                            <span>OfferBot Pro</span>
                        </div>
                    </div>

                    <nav className="sidebar-nav">
                        <SidebarItem to="/" icon={LayoutDashboard} label="Dashboard" />
                        <SidebarItem to="/offers" icon={Send} label="Disparar Oferta" />
                        <SidebarItem to="/groups" icon={Users} label="Grupos" />
                        <SidebarItem to="/templates" icon={FileText} label="Templates" />
                        <SidebarItem to="/connection" icon={Activity} label="WhatsApp" />
                        <SidebarItem to="/logs" icon={History} label="Histórico" />
                    </nav>

                    <div className="sidebar-footer">
                        <button className="logout-btn">
                            <LogOut size={20} />
                            <span>Sair</span>
                        </button>
                    </div>
                </aside>

                <main className="main-content">
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/offers" element={<Offers />} />
                        <Route path="/groups" element={<Groups />} />
                        <Route path="/templates" element={<Templates />} />
                        <Route path="/connection" element={<Connection />} />
                        <Route path="/logs" element={<Logs />} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

export default App;
