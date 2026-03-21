import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Users, CheckCircle, Activity, ArrowRight } from 'lucide-react';
import api from '../api';

const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="stat-card glass">
        <div style={{ color }} className="stat-icon-bg">
            <Icon size={24} />
        </div>
        <span className="stat-label">{label}</span>
        <span className="stat-value">{value}</span>
    </div>
);

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [toast, setToast] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        api.get('/dashboard/stats').then(res => setStats(res.data));

        // Handle payment status from URL
        const params = new URLSearchParams(window.location.search);
        const status = params.get('status');
        if (status === 'success') {
            setToast({ message: 'Pagamento aprovado! Sua conta Pro está ativa.', type: 'success' });
            window.history.replaceState({}, document.title, "/");
        } else if (status === 'failure') {
            setToast({ message: 'O pagamento não foi concluído. Tente novamente.', type: 'error' });
            window.history.replaceState({}, document.title, "/");
        }
    }, []);

    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [toast]);

    if (!stats) return <div className="loading">Carregando dashboard...</div>;

    return (
        <div className="dashboard-page">
            <header className="page-header">
                <h1>Dashboard Principal</h1>
                <p>Resumo de atividades e status do sistema</p>
            </header>

            <div className="stats-grid">
                <StatCard
                    icon={Send}
                    label="Ofertas Totais"
                    value={stats.totalOffers}
                    color="var(--primary)"
                />
                <StatCard
                    icon={Users}
                    label="Grupos Cadastrados"
                    value={stats.totalGroups}
                    color="#38bdf8"
                />
                <StatCard
                    icon={CheckCircle}
                    label="Envios Realizados"
                    value={stats.totalSends}
                    color="var(--success)"
                />
                <StatCard
                    icon={Activity}
                    label="Status WhatsApp"
                    value={stats.waStatus.toUpperCase()}
                    color={stats.waStatus === 'ready' ? 'var(--success)' : 'var(--warning)'}
                />
            </div>

            {toast && (
                <div className={`toast-alert ${toast.type}`} style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000 }}>
                    {toast.type === 'success' ? <CheckCircle size={24} /> : <Activity size={24} />}
                    <span>{toast.message}</span>
                </div>
            )}

            <div className="dashboard-recent-grid">
                <section className="recent-offers glass card-section">
                    <div className="section-header">
                        <h2>Últimas Ofertas</h2>
                        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/offers')}>Ver todas</button>
                    </div>
                    <div className="recent-list">
                        {stats.recentOffers.map(offer => (
                            <div key={offer.id} className="recent-item">
                                <div className="item-info">
                                    <strong>{offer.title}</strong>
                                    <span>{offer.link.substring(0, 30)}...</span>
                                </div>
                                <div className={`status-badge ${offer.status.toLowerCase()}`}>
                                    {offer.status}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="recent-logs glass card-section">
                    <div className="section-header">
                        <h2>Últimos Envios</h2>
                        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/logs')}>Ver logs</button>
                    </div>
                    <div className="recent-list">
                        {stats.recentLogs.map(log => (
                            <div key={log.id} className="recent-item">
                                <div className="item-info">
                                    <strong>{log.group.name}</strong>
                                    <span>{new Date(log.createdAt).toLocaleString()}</span>
                                </div>
                                <div className={`status-badge ${log.status.toLowerCase()}`}>
                                    {log.status}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div >
    );
};

export default Dashboard;
