import React, { useEffect, useState } from 'react';
import { RefreshCw, LogOut, CheckCircle, AlertCircle, QrCode, Activity } from 'lucide-react';
import api from '../api';

const Connection = () => {
    const [data, setData] = useState({ status: 'loading', qrCode: null });
    const [loading, setLoading] = useState(false);

    const fetchStatus = async () => {
        try {
            const res = await api.get('/whatsapp/status');
            setData(res.data);
        } catch (err) {
            console.error('Error fetching status', err);
        }
    };

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleReconnect = async () => {
        setLoading(true);
        try {
            await api.post('/whatsapp/reconnect');
            setTimeout(fetchStatus, 2000);
        } catch (err) {
            console.error('Error reconnecting', err);
        }
        setLoading(false);
    };

    const handleLogout = async () => {
        setLoading(true);
        try {
            await api.post('/whatsapp/logout');
            await fetchStatus();
        } catch (err) {
            console.error('Error logging out', err);
        }
        setLoading(false);
    };

    const handleRefresh = async () => {
        if (data.status === 'disconnected') {
            await handleReconnect();
        } else {
            await fetchStatus();
        }
    };

    const getStatusDisplay = () => {
        switch (data.status) {
            case 'ready':
                return {
                    icon: CheckCircle,
                    label: 'Conectado e Pronto',
                    color: 'var(--success)',
                    desc: 'O bot está pronto para enviar mensagens.'
                };
            case 'qr':
                return {
                    icon: QrCode,
                    label: 'Aguardando Leitura',
                    color: 'var(--warning)',
                    desc: 'Escaneie o QR Code abaixo com seu WhatsApp.'
                };
            case 'authenticated':
                return {
                    icon: Activity,
                    label: 'Autenticado',
                    color: 'var(--primary)',
                    desc: 'Sessão iniciada, carregando dados...'
                };
            case 'loading':
                return {
                    icon: RefreshCw,
                    label: 'Carregando...',
                    color: 'var(--text-secondary)',
                    desc: 'Iniciando o serviço do WhatsApp...'
                };
            default:
                return {
                    icon: AlertCircle,
                    label: 'Desconectado',
                    color: 'var(--error)',
                    desc: 'A conexão com o WhatsApp foi perdida.'
                };
        }
    };

    const status = getStatusDisplay();
    const StatusIcon = status.icon;

    return (
        <div className="connection-page">
            <header className="page-header">
                <h1>Conexão WhatsApp</h1>
                <p>Gerencie a sessão do seu bot</p>
            </header>

            <div className="connection-container glass">
                <div className="status-banner" style={{ backgroundColor: `${status.color}15`, borderLeft: `4px solid ${status.color}` }}>
                    <StatusIcon size={24} color={status.color} />
                    <div className="status-info">
                        <h3>{status.label}</h3>
                        <p>{status.desc}</p>
                    </div>
                    <div className="status-actions">
                        <button className="btn btn-secondary" onClick={handleRefresh} disabled={loading}>
                            <RefreshCw size={18} className={loading ? 'spin' : ''} />
                            {data.status === 'disconnected' ? 'Tentar Reconectar' : 'Atualizar'}
                        </button>
                        {data.status === 'ready' && (
                            <button className="btn btn-danger" onClick={handleLogout} disabled={loading}>
                                <LogOut size={18} />
                                Desconectar
                            </button>
                        )}
                    </div>
                </div>

                {data.status === 'qr' && data.qrCode && (
                    <div className="qr-section">
                        <div className="qr-code-wrapper">
                            <img src={data.qrCode} alt="WhatsApp QR Code" />
                        </div>
                        <div className="qr-instructions">
                            <ol>
                                <li>Abra o WhatsApp no seu celular</li>
                                <li>Toque em <strong>Aparelhos Conectados</strong></li>
                                <li>Toque em <strong>Conectar um aparelho</strong></li>
                                <li>Aponte a câmera para esta tela</li>
                            </ol>
                        </div>
                    </div>
                )}

                {data.status === 'ready' && (
                    <div className="ready-section">
                        <div className="success-animation">
                            <CheckCircle size={80} color="var(--success)" />
                        </div>
                        <p>Seu sistema está operando normalmente e pronto para disparos.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Connection;
