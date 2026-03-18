import React, { useEffect, useState } from 'react';
import { History as HistoryIcon, Activity, ExternalLink, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../api';

const Logs = () => {
    const [sendLogs, setSendLogs] = useState([]);
    const [activeTab, setActiveTab] = useState('sends');

    const fetchLogs = async () => {
        const res = await api.get(`/logs/${activeTab}`);
        setSendLogs(res.data);
    };

    useEffect(() => {
        fetchLogs();
    }, [activeTab]);

    return (
        <div className="logs-page">
            <header className="page-header">
                <h1>Histórico e Logs</h1>
                <p>Acompanhe o status de todos os envios realizados</p>
            </header>

            <div className="tab-container glass">
                <button
                    className={`tab-btn ${activeTab === 'sends' ? 'active' : ''}`}
                    onClick={() => setActiveTab('sends')}
                >
                    <HistoryIcon size={18} />
                    Logs de Envios
                </button>
                <button
                    className={`tab-btn ${activeTab === 'system' ? 'active' : ''}`}
                    onClick={() => setActiveTab('system')}
                >
                    <Activity size={18} />
                    Logs do Sistema
                </button>
            </div>

            <div className="glass table-container overflow-x">
                {activeTab === 'sends' ? (
                    <table>
                        <thead>
                            <tr>
                                <th>Data/Hora</th>
                                <th>Oferta</th>
                                <th>Grupo</th>
                                <th>Status</th>
                                <th>Detalhes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sendLogs.map(log => (
                                <tr key={log.id}>
                                    <td>{new Date(log.createdAt).toLocaleString()}</td>
                                    <td>
                                        <div className="item-info">
                                            <strong>{log.offer.title}</strong>
                                            <a href={log.offer.link} target="_blank" className="link-url">
                                                {log.offer.link.substring(0, 20)}...
                                                <ExternalLink size={12} />
                                            </a>
                                        </div>
                                    </td>
                                    <td>{log.group.name}</td>
                                    <td>
                                        <div className={`status-badge-inline ${log.status.toLowerCase()}`}>
                                            {log.status === 'SENT' ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                                            {log.status}
                                        </div>
                                    </td>
                                    <td className="log-error">{log.errorMessage || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="system-logs-placeholder p-8">
                        <p>Logs técnicos do sistema serão exibidos aqui...</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Logs;
