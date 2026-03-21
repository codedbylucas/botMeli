import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, Send, History, Settings, LogOut, Activity, Bot, CreditCard } from 'lucide-react';

// Pages
import Dashboard from './pages/Dashboard';
import Groups from './pages/Groups';
import Templates from './pages/Templates';
import Offers from './pages/Offers';
import Connection from './pages/Connection';
import Logs from './pages/Logs';
import Login from './pages/Login';
import Register from './pages/Register';
import Checkout from './pages/Checkout';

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
    const [token, setToken] = useState(localStorage.getItem('offerbot_token'));

    const handleLogout = () => {
        localStorage.removeItem('offerbot_token');
        setToken(null);
    };

    if (!token) {
        return (
            <Router>
                <Routes>
                    <Route path="/login" element={<Login setToken={setToken} />} />
                    <Route path="/register" element={<Register setToken={setToken} />} />
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </Router>
        );
    }

    return (
        <Router>
            <div className="app-container">
                <aside className="sidebar">
                    <div className="sidebar-header">
                        <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Bot size={32} color="var(--primary)" />
                            <span style={{ fontSize: '1.2rem', fontWeight: 'bold', background: 'linear-gradient(45deg, var(--primary), #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>OfferBot Pro</span>
                        </div>
                    </div>

                    <nav className="sidebar-nav">
                        <SidebarItem to="/" icon={LayoutDashboard} label="Dashboard" />
                        <SidebarItem to="/offers" icon={Send} label="Disparar Oferta" />
                        <SidebarItem to="/groups" icon={Users} label="Grupos" />
                        <SidebarItem to="/templates" icon={FileText} label="Templates" />
                        <SidebarItem to="/connection" icon={Activity} label="WhatsApp" />
                        <SidebarItem to="/checkout" icon={CreditCard} label="Assinar Pro" />
                        <SidebarItem to="/logs" icon={History} label="Histórico" />
                    </nav>

                    <div className="sidebar-footer">
                        <button className="logout-btn" onClick={handleLogout}>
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
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/logs" element={<Logs />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

export default App;
