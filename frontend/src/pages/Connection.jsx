import React, { useEffect, useState } from 'react';
import { RefreshCw, LogOut, CheckCircle, AlertCircle, QrCode, Activity, Wifi } from 'lucide-react';
import api from '../api';

const Connection = () => {
    const [data, setData] = useState({ status: 'disconnected', qrCode: null });
    const [loading, setLoading] = useState(false);
    const [connecting, setConnecting] = useState(false);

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
        const interval = setInterval(fetchStatus, 4000);
        return () => clearInterval(interval);
    }, []);

    const handleConnect = async () => {
        setConnecting(true);
        setData({ status: 'loading', qrCode: null });
        try {
            await api.post('/whatsapp/reconnect');
            setTimeout(fetchStatus, 2000);
        } catch (err) {
            console.error('Error connecting', err);
            setData({ status: 'disconnected', qrCode: null });
        }
        setConnecting(false);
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

    const getStatusDisplay = () => {
        switch (data.status) {
            case 'ready':
                return { icon: CheckCircle, label: 'Conectado e Pronto', color: 'var(--success)', desc: 'O bot está pronto para enviar mensagens.' };
            case 'qr':
                return { icon: QrCode, label: 'Aguardando Leitura do QR Code', color: 'var(--warning)', desc: 'Escaneie o QR Code abaixo com seu WhatsApp.' };
            case 'authenticated':
                return { icon: Activity, label: 'Autenticado', color: 'var(--primary)', desc: 'Sessão iniciada, carregando dados...' };
            case 'loading':
                return { icon: RefreshCw, label: 'Iniciando conexão...', color: 'var(--text-secondary)', desc: 'Aguarde, estamos preparando o QR Code para você.' };
            default:
                return { icon: AlertCircle, label: 'Desconectado', color: 'var(--error)', desc: 'Clique em "Conectar WhatsApp" para gerar seu QR Code.' };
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
                    <StatusIcon size={24} color={status.color} className={data.status === 'loading' ? 'spin' : ''} />
                    <div className="status-info">
                        <h3>{status.label}</h3>
                        <p>{status.desc}</p>
                    </div>
                    <div className="status-actions">
                        {data.status === 'disconnected' && (
                            <button className="btn btn-primary" onClick={handleConnect} disabled={connecting || loading}>
                                <Wifi size={18} />
                                {connecting ? 'Conectando...' : 'Conectar WhatsApp'}
                            </button>
                        )}
                        {(data.status === 'qr' || data.status === 'authenticated' || data.status === 'loading') && (
                            <button className="btn btn-secondary" onClick={fetchStatus} disabled={loading}>
                                <RefreshCw size={18} />
                                Atualizar Status
                            </button>
                        )}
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

                {data.status === 'loading' && (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                        <RefreshCw size={48} className="spin" color="var(--primary)" style={{ marginBottom: '15px' }} />
                        <p>Gerando QR Code, aguarde alguns segundos...</p>
                    </div>
                )}

                {data.status === 'disconnected' && (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                        <AlertCircle size={60} color="var(--error)" style={{ marginBottom: '15px', opacity: 0.5 }} />
                        <p style={{ marginBottom: '20px' }}>Seu WhatsApp ainda não está conectado.</p>
                        <button className="btn btn-primary" onClick={handleConnect} disabled={connecting}>
                            <Wifi size={18} />
                            {connecting ? 'Conectando...' : 'Clique aqui para Conectar'}
                        </button>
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
